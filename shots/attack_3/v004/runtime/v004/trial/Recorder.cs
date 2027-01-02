using System.Collections.Concurrent;
using System.IO.Compression;
using System.Numerics;
using Godot;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using MegaCrit.Sts2.Core.Nodes.Combat;

namespace AstraTrialDriver;

// Only the isolated local trial driver can start a recording. Never distributed with the skin.
internal sealed class Recorder : IDisposable
{
    private readonly string folder;
    private readonly ulong begin = Time.GetTicksUsec();
    private int frames;
    private bool closed;
    private readonly StreamWriter times;
    private readonly BlockingCollection<byte[]> pending = new(48);
    private readonly Task writer;
    private Node2D? visual;
    private NCreature? owner;
    private Bone2D? rib, arm, pauldron;
    private Godot.Vector2 socket;
    private Node2D? sampledActor;
    private readonly bool mixed=OS.GetCmdlineArgs().Contains("--astra-mixed");

    public Recorder(string key="film")
    {
        folder = Path.Combine(OS.GetUserDataDir(), key+"_" + DateTime.UtcNow.ToString("yyyyMMdd_HHmmss_fff"));
        Directory.CreateDirectory(folder);
        times = new StreamWriter(Path.Combine(folder, "frames.csv"));
        times.WriteLine("index,us,clip,cel,active_animation,tick,arm_error_mpx,pauldron_error_mpx,host_visible,visual_visible,rig");
        // Block only the writer on disk latency. Keep all engine API calls on the main thread.
        writer = Task.Factory.StartNew(() => {
            // Write lossless differences to keep disk bandwidth out of the game loop.
            using var file = File.Open(Path.Combine(folder,"capture.z"),FileMode.CreateNew);
            using var stream = new ZLibStream(file,CompressionLevel.Fastest);
            var previous = new byte[1280*720*4];
            var delta = new byte[previous.Length];
            foreach (byte[] buffer in pending.GetConsumingEnumerable())
            {
                for(int i=0;i<previous.Length;i+=Vector<byte>.Count)
                    (new Vector<byte>(buffer,i)^new Vector<byte>(previous,i)).CopyTo(delta,i);
                stream.Write(delta);
                previous=buffer;
            }
        }, TaskCreationOptions.LongRunning);
        RenderingServer.FramePostDraw += Frame;
    }

    private void Frame()
    {
        ulong now = Time.GetTicksUsec();
        if (closed) return;
        if (now - begin > 15500000 || frames >= 960) { Dispose(); return; }
        try
        {
            var root = ((SceneTree)Engine.GetMainLoop()).Root;
            using var image = root.GetTexture().GetImage();
            if (image.GetWidth() != 1280 || image.GetHeight() != 720)
                throw new InvalidOperationException("Unexpected viewport size");
            if (frames == 0) GD.Print($"ASTRA_FILM {image.GetWidth()}x{image.GetHeight()} {image.GetFormat()}");
            if (image.GetFormat()!=Image.Format.Rgba8) image.Convert(Image.Format.Rgba8);
            if (!pending.TryAdd(image.GetData(), 1500)) throw new IOException("Capture buffer full");
            visual ??= NCombatRoom.Instance?.FindChild("AstraVisuals", true, false) as Node2D
                ?? throw new InvalidOperationException($"Lost player visual at draw {frames}");
            if (!GodotObject.IsInstanceValid(visual) || !visual.IsInsideTree())
                throw new InvalidOperationException($"Player left the tree at draw {frames}");
            var body=visual.GetNode<AnimatedSprite2D>("Body");
            var layer=visual.GetNode<Node2D>("AstraLayer");
            var surface=layer.GetNode<Sprite2D>("AstraSurface");
            var hurt=visual.GetNode<Node2D>("Hurt1");
            if (owner==null) {
                Node? ancestor=visual;
                while (ancestor is not null && ancestor is not NCreature) ancestor=ancestor.GetParent();
                owner=ancestor as NCreature ?? throw new InvalidOperationException("Cannot identify actor");
            }
            var picture=visual.GetNode<Sprite2D>("CastImage");
            int shown=(picture.Visible?1:0)+(body.Visible?1:0)+(layer.Visible && surface.Visible?1:0)+(hurt.Visible?1:0);
            int hostVisible=visual.GetParent<Node2D>().IsVisibleInTree()?1:0;
            int visualVisible=visual.IsVisibleInTree()?1:0;
            if (owner.Body.Visible || shown!=1 || !visual.Visible || hostVisible!=1 || visualVisible!=1)
                throw new InvalidOperationException($"Invalid appearance draw={frames} host={hostVisible} visual={visualVisible} shown={shown} original={owner.Body.Visible}");
            // Record only the active surface. A hidden rig retains its last animation.
            string clip;
            int cel;
            string animation="", rig="";
            double sample=0;
            int armError=-1, capError=-1;
            if (layer.Visible) {
                var canvas=layer.GetNode<SubViewport>("RigCanvas");
                var actor=canvas.GetChildren().OfType<Node2D>().Single(node=>node.Visible);
                // UpdateMode.Once becomes Disabled after rendering. The surface
                // stays visible and reuses its cached pose on repeated idle cels.
                if(!surface.IsVisibleInTree() || surface.Texture?.GetRid()!=canvas.GetTexture().GetRid())
                    throw new InvalidOperationException("missing rig surface");
                rig=actor.Name.ToString();
                var player=actor.GetNode<AnimationPlayer>("AnimationPlayer");
                animation=player.CurrentAnimation.ToString().Split('/').Last();
                clip=animation switch {
                    "idle"=>"idle", "attack_2"=>"attack_2",
                    "attack_3" or "attack_3_032" or "attack_3_056" or "attack_3_079"=>"attack_3",
                    _=>throw new InvalidOperationException($"Unexpected rig {rig}/{animation} at draw {frames}")
                };
                sample=player.CurrentAnimationPosition*(clip=="attack_3" ? 96 : clip=="idle" ? 24 : 60);
                cel=(int)Math.Floor(sample+.0001);
                if (clip=="attack_3") {
                    if (cel<0 || cel>92) throw new InvalidOperationException($"Unexpected slash {animation}/{cel} at draw {frames}");
                    if (rib==null || sampledActor!=actor) {
                        sampledActor=actor;
                        var bones=actor.GetNode<Skeleton2D>("Skeleton2D");
                        if (bones.GetBoneCount()!=96) throw new InvalidOperationException("Missing slash skeleton");
                        rib=(Bone2D)bones.FindChild("NearRib",true,false);
                        arm=(Bone2D)bones.FindChild("UpperR",true,false);
                        pauldron=(Bone2D)bones.FindChild("PauldronR",true,false);
                        socket=rib.GetSkeletonRest().AffineInverse()*arm.GetSkeletonRest().Origin;
                        GD.Print($"ASTRA_FILM rig={actor.Name} bones={bones.GetBoneCount()} animation={animation} tracks={player.GetAnimation(animation).GetTrackCount()}");
                    }
                    armError=(int)Math.Round(500*rib.ToLocal(arm!.GlobalPosition).DistanceTo(socket));
                    capError=(int)Math.Round(500*pauldron!.GlobalPosition.DistanceTo(arm.GlobalPosition)*2);
                    if(cel>=34 && (armError>10 || capError>10)) throw new InvalidOperationException($"Drift at {sample}: {armError}/{capError} mpx");
                } else if(cel<0 || cel>(clip=="idle" ? 96 : 72))
                    throw new InvalidOperationException($"Unexpected sample {animation}/{cel} at draw {frames}");
            } else if (mixed && hurt.Visible) {
                clip="hurt_1";
                cel=hurt.GetMeta("cel").AsInt32();
            } else if (mixed && picture.Visible) {
                clip="cast_1";
                cel=picture.GetMeta("cel").AsInt32();
            } else {
                clip=body.Animation.ToString();
                if(!mixed || !clip.StartsWith("die_")) throw new InvalidOperationException($"Unexpected sprite fallback {clip}");
                clip="die_1";
                cel=body.Frame;
            }
            times.WriteLine(FormattableString.Invariant($"{frames},{now},{clip},{cel},{animation},{sample:F5},{armError},{capError},{hostVisible},{visualVisible},{rig}"));
            frames++;
        }
        catch (Exception ex)
        {
            GD.Print($"ASTRA_FILM failed {ex.Message}");
            Dispose();
        }
    }

    public void Dispose()
    {
        if (closed) return;
        closed = true;
        RenderingServer.FramePostDraw -= Frame;
        pending.CompleteAdding();
        writer.GetAwaiter().GetResult();
        pending.Dispose();
        times.Dispose();
        GD.Print($"ASTRA_FILM frames={frames}");
    }
}
