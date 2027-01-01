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

    public Recorder(string key="film")
    {
        folder = Path.Combine(OS.GetUserDataDir(), key+"_" + DateTime.UtcNow.ToString("yyyyMMdd_HHmmss_fff"));
        Directory.CreateDirectory(folder);
        times = new StreamWriter(Path.Combine(folder, "frames.csv"));
        times.WriteLine("index,us,clip,cel,cast_id,state,lids,fingers,host_visible,visual_visible");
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
            // The combat-room singleton is cleared at lethal damage. The mounted
            // actor stays in the tree for the entire terminal animation.
            visual ??= NCombatRoom.Instance?.FindChild("AstraVisuals", true, false) as Node2D
                ?? throw new InvalidOperationException($"Lost player visual at draw {frames}");
            if (!GodotObject.IsInstanceValid(visual) || !visual.IsInsideTree())
                throw new InvalidOperationException($"Player left the tree at draw {frames}");
            var body=visual.GetNode<AnimatedSprite2D>("Body");
            var layer=visual.GetNode<Node2D>("AstraLayer");
            var surface=layer.GetNode<Sprite2D>("AstraSurface");
            var hurt=visual.GetNode<Node2D>("Hurt1");
            // Lethal damage reparents the visual to the defeat layer.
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
            int serial=0, lids=-1, fingers=-1;
            string state="";
            if (picture.Visible) {
                var cast=visual.GetNode<Node2D>("CastRender/Cast");
                clip="cast_1";
                state=picture.GetMeta("state").AsString();
                serial=picture.GetMeta("cast_id").AsInt32();
                cel=picture.GetMeta("cel").AsInt32();
                lids=((Sprite2D)cast.FindChild("Lids")).Frame;
                var hand=(Sprite2D)cast.FindChild("Fingers");
                fingers=hand.Frame;
                if (state=="hold" && (lids!=44 || fingers<48 || fingers>50 || !hand.Visible
                    || ((Sprite2D)cast.FindChild("ReleaseHand")).Visible || ((Sprite2D)cast.FindChild("BridgeHand")).Visible
                    || !((Sprite2D)cast.FindChild("GildedCuff")).Visible))
                    throw new InvalidOperationException("lost closed eyes or fist");
                var anchor=picture.ToGlobal(cast.GetNode<Node2D>("Skeleton2D/Ground").GlobalPosition);
                if (anchor.DistanceTo(visual.GlobalPosition)>.01f) throw new InvalidOperationException("cast origin");
            } else if (layer.Visible) {
                var player=layer.GetNode<AnimationPlayer>("RigCanvas/UppercutRig/AnimationPlayer");
                clip=player.CurrentAnimation.ToString().Split('/').Last();
                cel=(int)Math.Floor(player.CurrentAnimationPosition * 60 + .0001);
                if(clip!="attack_2" || cel<0 || cel>=72)
                    throw new InvalidOperationException($"Unexpected uppercut {clip}/{cel} at draw {frames}");
            } else if (hurt.Visible) {
                clip="hurt_1";
                cel=hurt.GetMeta("cel").AsInt32();
            } else {
                clip=body.Animation.ToString();
                cel=body.Frame; // Zero-based. attack_3/030 is displayed at index 29.
            }
            times.WriteLine($"{frames},{now},{clip},{cel},{serial},{state},{lids},{fingers},{hostVisible},{visualVisible}");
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
