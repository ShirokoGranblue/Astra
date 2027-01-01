using Godot;

namespace Astra;

internal sealed partial class AstraMount
{
    private static PackedScene castScene = null!;
    private SubViewport castCanvas = null!;
    private Sprite2D castImage = null!;
    private AnimationPlayer castPlayer = null!;
    private Sprite2D castFingers = null!;
    private int shownCast;
    private string castPhase = "";

    private static void LoadCast()
    {
        castScene = GD.Load<PackedScene>(Assets + "cast_1/Starlight.tscn")
            ?? throw new InvalidDataException("Cast scene missing");
    }

    private void AttachCast()
    {
        // Preserve negative drawing layers and composite on the same 1024 grid as idle.
        castCanvas = new SubViewport {
            Name = "CastRender", Size = new Vector2I(1024, 768), TransparentBg = true,
            Disable3D = true, GuiDisableInput = true, World2D = new World2D(),
            RenderTargetUpdateMode = SubViewport.UpdateMode.Disabled
        };
        visual.AddChild(castCanvas);
        var actor = castScene.Instantiate<Node2D>();
        actor.Name = "Cast";
        actor.Scale = Vector2.One * .5f;
        castCanvas.AddChild(actor);
        castImage = new Sprite2D {
            Name = "CastImage", Centered = false, Position = body.Position, Visible = false,
            Texture = castCanvas.GetTexture(), TextureFilter = body.TextureFilter,
            Material = new CanvasItemMaterial { BlendMode = CanvasItemMaterial.BlendModeEnum.PremultAlpha }
        };
        visual.AddChild(castImage);
        castPlayer = actor.GetNode<AnimationPlayer>("AnimationPlayer");
        castPlayer.CallbackModeProcess = AnimationMixer.AnimationCallbackModeProcess.Manual;
        castFingers = (Sprite2D)actor.FindChild("Fingers");
        var clip = castPlayer.GetAnimation("cast_1");
        if (clip == null || clip.GetTrackCount() != 107 || Math.Abs(clip.Length - CastClock.End) > .000001 ||
            actor.FindChildren("*", "Bone2D", true, false).Count != 46 ||
            actor.GetNode<Bone2D>("Skeleton2D/Ground").Position != new Vector2(896, 1344) || castFingers == null)
            throw new InvalidDataException("Invalid cast_1 animation or floor anchor");
        AstraEvents.Trace($"cast ready length={clip.Length:F7} tracks={clip.GetTrackCount()}");
    }

    internal void PlayCast(string name)
    {
        if (disposed || director.Dead) return;
        reviveFadeRemaining = 0;
        if (reaction.Visible) FinishHurt();
        var clock = director.Cast;
        AstraEvents.Trace($"cast request {name} from={clock.State} at={clock.Time:F6}");
        director.PlayCast(name);
        if (director.Casting) Draw();
    }

    private void DrawCast(CastClock clock)
    {
        if (!castImage.Visible)
        {
            body.Visible = false;
            castPlayer.Play("cast_1");
            castCanvas.RenderTargetUpdateMode = SubViewport.UpdateMode.Always;
            castImage.Visible = true;
        }
        if (shownCast != clock.Serial)
        {
            if (shownCast > 0) AstraEvents.Trace($"cast follow id={shownCast} from={castPhase}");
            shownCast = clock.Serial;
            castPhase = "";
            AstraEvents.Trace($"cast begin {clock.Name} id={shownCast} prior={last.Clip}/{last.Index + 1}");
            castImage.SetMeta("cast_id", shownCast);
        }

        // Always evaluate the stepped eyelid and hand tracks from the left.
        // A backward Godot seek alone can expose the next (release) key.
        if (clock.BodyTime < castPlayer.CurrentAnimationPosition)
        {
            castPlayer.Seek(0, true);
            castPlayer.Advance(0);
        }
        castPlayer.Seek(clock.BodyTime, true);
        castPlayer.Advance(0);
        castImage.SetMeta("time_s", clock.Time);
        castImage.SetMeta("cel", clock.Cel);
        if (castPhase != clock.State)
        {
            castPhase = clock.State;
            castImage.SetMeta("state", castPhase);
            AstraEvents.Trace($"cast state={castPhase} id={shownCast} source={clock.Time:F6} body={clock.BodyTime:F6} cel={clock.Cel} fingers={castFingers.Frame}");
        }
    }

    private void HideCast()
    {
        castImage.Visible = false;
        castCanvas.RenderTargetUpdateMode = SubViewport.UpdateMode.Disabled;
        castPlayer.Stop();
        body.Visible = true;
        AstraEvents.Trace($"cast end id={shownCast}");
        shownCast = 0;
        castPhase = "";
    }
}
