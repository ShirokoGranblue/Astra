using Godot;

namespace Astra;

internal sealed partial class AstraMount
{
    private static PackedScene rigScene = null!;
    private static Shader sampling = null!;
    private SubViewport canvas = null!;
    private Node2D rigLayer = null!;
    private AnimationPlayer rigPlayer = null!;
    private double previous;

    private static void LoadRig()
    {
        sampling = GD.Load<Shader>(Assets + "uppercut/plate.gdshader") ?? throw new InvalidDataException("Shader missing");
        rigScene = GD.Load<PackedScene>(Assets + "attack_3/Astra.tscn")
            ?? throw new InvalidDataException("Astra diagonal slash missing");
        var probe = rigScene.Instantiate<Node2D>();
        try
        {
            var rig = probe.GetNode<Skeleton2D>("Skeleton2D");
            var player = probe.GetNode<AnimationPlayer>("AnimationPlayer");
            var chest = rig.GetNode<Bone2D>("Ground/Pelvis/Spine/Cuirass/NearRib");
            if (rig.Position != new Vector2(-896, -1344) ||
                rig.FindChildren("*", "Bone2D", true, false).Count != 96 ||
                !chest.HasNode("UpperR") || !chest.HasNode("PauldronR") || !chest.HasNode("Clavicle"))
                throw new InvalidDataException("Invalid v004 chest socket or floor anchor");
            foreach (string name in new[] { "idle", "attack_2", "attack_3", "attack_3_032", "attack_3_056", "attack_3_079" })
            {
                var clip = player.GetAnimation(name);
                double duration = name switch {
                    "idle" => 4, "attack_2" => UppercutClock.End / UppercutClock.SourceHz,
                    _ => AstraDirector.End / 96.0
                };
                var loop = name == "idle" ? Animation.LoopModeEnum.Linear : Animation.LoopModeEnum.None;
                if (clip == null || clip.GetTrackCount() != 489 ||
                    Math.Abs(clip.Length - duration) > .00001 || clip.LoopMode != loop)
                    throw new InvalidDataException($"Invalid rig clip {name}");
            }
        }
        finally { probe.Free(); }
        AstraEvents.Trace($"assets attack_2 bones=96 tracks=489 speed={UppercutClock.AttackRate:F2}");
        AstraEvents.Trace("assets attack_3 rig=v004 bones=96 tracks=489");
    }

    private void AttachRig()
    {
        // Keep the original rig's negative Z layers inside its own canvas.
        rigLayer = new Node2D {Name="AstraLayer", Visible=false};
        visual.AddChild(rigLayer);
        canvas = new SubViewport {
            Name="RigCanvas", Size=new Vector2I(1024,768), TransparentBg=true,
            Disable3D=true, GuiDisableInput=true, World2D=new World2D(),
            RenderTargetUpdateMode=SubViewport.UpdateMode.Once
        };
        rigLayer.AddChild(canvas);
        var rig = rigScene.Instantiate<Node2D>();
        rig.Name = "SlashRig";
        rig.Position = new Vector2(448,672);
        rig.Scale = Vector2.One * .5f;
        canvas.AddChild(rig);
        var composite = new Shader { Code = """
            shader_type canvas_item;
            render_mode blend_premul_alpha, unshaded;
            void fragment() {
                vec2 a = dFdx(UV)*0.25;
                vec2 b = dFdy(UV)*0.25;
                COLOR = 0.25*(texture(TEXTURE,UV-a-b)+texture(TEXTURE,UV+a-b)
                            + texture(TEXTURE,UV-a+b)+texture(TEXTURE,UV+a+b));
            }
            """ };
        var surface = new Sprite2D {
            Name="AstraSurface", Centered=false, Position=new Vector2(-448,-672),
            Texture=canvas.GetTexture(),
            TextureFilter=CanvasItem.TextureFilterEnum.Linear, Material=new ShaderMaterial {Shader=composite}
        };
        rigLayer.AddChild(surface);
        rigPlayer = rig.GetNode<AnimationPlayer>("AnimationPlayer");
        rigPlayer.CallbackModeProcess = AnimationMixer.AnimationCallbackModeProcess.Manual;
        var soft = new ShaderMaterial { Shader = sampling };
        foreach (var kind in new[] { "Sprite2D", "Polygon2D" })
            foreach (CanvasItem piece in rig.FindChildren("*",kind,true,false))
                piece.Material ??= soft;
    }

    private void HideRig()
    {
        if (!rigLayer.Visible) return;
        rigLayer.Visible = false;
        canvas.RenderTargetUpdateMode = SubViewport.UpdateMode.Disabled;
        rigPlayer.Stop(true);
    }

    private void DrawIdle(int index)
    {
        if (rigPlayer.CurrentAnimation != "idle")
            rigPlayer.Play("idle", 0);
        rigPlayer.Seek(index / 24.0, true);
    }

    private void DrawSlash(string clip, double position)
    {
        // Spend the existing six approach keys moving off this exact breath.
        // Only transforms are mixed. The skin and output surface stay live.
        if (rigPlayer.CurrentAnimation != clip)
        {
            double blend = rigPlayer.CurrentAnimation == "idle" ? 6.0 / 96 : 0;
            rigPlayer.Play(clip, blend);
            previous = 0;
            AstraEvents.Trace($"start {clip} rig=v004");
        }
        SampleAttack(position);
    }

    private void SampleAttack(double position)
    {
        if (position <= previous)
            rigPlayer.Seek(position, true);
        else
        {
            rigPlayer.Advance(position - previous);
            // Evaluate the resulting weight on this very draw, including low fps.
            rigPlayer.Advance(0);
        }
        previous = position;
    }
}
