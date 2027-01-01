using Godot;

namespace Astra;

internal sealed partial class AstraMount
{
    private static PackedScene upperScene = null!;
    private static Shader sampling = null!;
    private SubViewport upperCanvas = null!;
    private Node2D upperLayer = null!;
    private Node2D upperRig = null!;
    private AnimationPlayer upperPlayer = null!;
    private int lastSwing;
    private double previous;
    private double fastBlendEnd;

    private static void LoadUppercut()
    {
        upperScene = GD.Load<PackedScene>(Assets + "uppercut/AstraVisuals.tscn") ?? throw new InvalidDataException("Astra rig missing");
        sampling = GD.Load<Shader>(Assets + "uppercut/plate.gdshader") ?? throw new InvalidDataException("Shader missing");
        var probe = upperScene.Instantiate<Node2D>();
        try
        {
            var rig = probe.GetNode<Skeleton2D>("Skeleton2D");
            var player = probe.GetNode<AnimationPlayer>("AnimationPlayer");
            if (rig.FindChildren("*","Bone2D",true,false).Count!=96 || rig.Position!=new Vector2(-896,-1344))
                throw new InvalidDataException("Wrong rig / floor anchor");
            foreach (string name in new[] { "idle", "attack_2" })
            {
                var clip = player.GetAnimation(name);
                if (clip == null || clip.GetTrackCount()!=489 || Math.Abs(clip.Length - (name=="idle"?4:1.2))>.0001)
                    throw new InvalidDataException($"Invalid clip {name}");
            }
        }
        finally { probe.Free(); }
        AstraEvents.Trace($"assets attack_2 bones=96 tracks=489 speed={UppercutClock.AttackRate:F2}");
    }

    private void AttachUppercut()
    {
        // Keep the original rig's negative Z layers inside its own canvas.
        upperLayer = new Node2D {Name="AstraLayer", Visible=false};
        visual.AddChild(upperLayer);
        upperCanvas = new SubViewport {
            Name="RigCanvas", Size=new Vector2I(1024,768), TransparentBg=true,
            Disable3D=true, GuiDisableInput=true, World2D=new World2D(),
            RenderTargetUpdateMode=SubViewport.UpdateMode.Once
        };
        upperLayer.AddChild(upperCanvas);
        var rig = upperRig = upperScene.Instantiate<Node2D>();
        rig.Name = "UppercutRig";
        rig.Position = new Vector2(448,672);
        rig.Scale = Vector2.One * .5f;
        upperCanvas.AddChild(rig);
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
            Texture=upperCanvas.GetTexture(),
            TextureFilter=CanvasItem.TextureFilterEnum.Linear, Material=new ShaderMaterial {Shader=composite}
        };
        upperLayer.AddChild(surface);
        upperPlayer = rig.GetNode<AnimationPlayer>("AnimationPlayer");
        upperPlayer.CallbackModeProcess = AnimationMixer.AnimationCallbackModeProcess.Manual;
        var soft = new ShaderMaterial { Shader = sampling };
        foreach (var kind in new[] { "Sprite2D", "Polygon2D" })
            foreach (CanvasItem piece in rig.FindChildren("*",kind,true,false))
                piece.Material ??= soft;
        upperPlayer.Play("idle");
        upperPlayer.Seek(0, true);
    }

    private void DrawUppercut(UppercutClock clock)
    {
        double target = clock.Sample / UppercutClock.SourceHz;
        bool fromIdle = !upperLayer.Visible;
        bool changed = fromIdle || clock.Sequence != lastSwing;
        if (changed)
        {
            if (fromIdle)
            {
                upperPlayer.Play("idle");
                upperPlayer.Seek(director.EntryIdle / 24.0, true);
                upperLayer.Visible = true;
                upperCanvas.RenderTargetUpdateMode = SubViewport.UpdateMode.Always;
                body.Visible = false;
            }
            else upperPlayer.Stop(true);
            double blend = fromIdle ? (target > 0 ? .030 : .066) : 0;
            fastBlendEnd = fromIdle && target > 0 ? target + blend : 0;
            upperPlayer.Play("attack_2", blend);
            lastSwing = clock.Sequence;
            AstraEvents.Trace($"start attack_2 id={lastSwing} from={clock.Sample:F2} rate={UppercutClock.AttackRate:F2}");
        }
        if (changed || target < previous)
            upperPlayer.Seek(target, true);
        else if (target > previous)
        {
            upperPlayer.Advance(target - previous);
            if (target < .066 || previous < fastBlendEnd) upperPlayer.Advance(0);
        }
        previous = target;
    }
}
