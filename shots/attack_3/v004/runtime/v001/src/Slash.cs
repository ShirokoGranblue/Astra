using Godot;

namespace Astra;

internal sealed partial class AstraMount
{
    private static PackedScene slashScene = null!;
    private Node2D slashRig = null!;
    private AnimationPlayer slashPlayer = null!;
    private string slashClip = "";

    private static void LoadSlash()
    {
        slashScene = GD.Load<PackedScene>(Assets + "attack_3/Astra.tscn")
            ?? throw new InvalidDataException("Astra diagonal slash missing");
        var probe = slashScene.Instantiate<Node2D>();
        try
        {
            var rig = probe.GetNode<Skeleton2D>("Skeleton2D");
            var player = probe.GetNode<AnimationPlayer>("AnimationPlayer");
            var chest = rig.GetNode<Bone2D>("Ground/Pelvis/Spine/Cuirass/NearRib");
            if (rig.Position != new Vector2(-896, -1344) ||
                rig.FindChildren("*", "Bone2D", true, false).Count != 96 ||
                !chest.HasNode("UpperR") || !chest.HasNode("PauldronR") || !chest.HasNode("Clavicle"))
                throw new InvalidDataException("Invalid v004 chest socket or floor anchor");
            foreach (var name in new[] { "attack_3", "attack_3_032", "attack_3_056", "attack_3_079" })
            {
                var clip = player.GetAnimation(name);
                if (clip == null || clip.GetTrackCount() != 489 ||
                    Math.Abs(clip.Length - AstraDirector.End / 96.0) > .00001 ||
                    clip.LoopMode != Animation.LoopModeEnum.None)
                    throw new InvalidDataException($"Invalid slash clip {name}");
            }
        }
        finally { probe.Free(); }
        AstraEvents.Trace("assets attack_3 rig=v004 bones=96 tracks=489");
    }

    private void AttachSlash()
    {
        // The two attacks are mutually exclusive. Share their off-screen
        // canvas and compositing pass while retaining each rig's own skins.
        slashRig = slashScene.Instantiate<Node2D>();
        slashRig.Name = "SlashRig";
        slashRig.Visible = false;
        slashRig.Position = upperRig.Position;
        slashRig.Scale = upperRig.Scale;
        upperCanvas.AddChild(slashRig);
        slashPlayer = slashRig.GetNode<AnimationPlayer>("AnimationPlayer");
        slashPlayer.CallbackModeProcess = AnimationMixer.AnimationCallbackModeProcess.Manual;
        var soft = new ShaderMaterial { Shader = sampling };
        foreach (var kind in new[] { "Sprite2D", "Polygon2D" })
            foreach (CanvasItem piece in slashRig.FindChildren("*", kind, true, false))
                piece.Material ??= soft;
    }

    private void DrawSlash(string clip, double position)
    {
        bool entering = !slashRig.Visible;
        if (entering)
        {
            body.Visible = false;
            upperRig.Visible = false;
            slashRig.Visible = true;
            upperLayer.Visible = true;
            upperCanvas.RenderTargetUpdateMode = SubViewport.UpdateMode.Always;
        }
        if (entering || slashClip != clip)
        {
            slashPlayer.Play(clip, 0);
            slashClip = clip;
            AstraEvents.Trace($"start {clip} rig=v004");
        }
        slashPlayer.Seek(position, true);
    }
}
