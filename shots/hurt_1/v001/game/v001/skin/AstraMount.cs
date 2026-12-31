using System.Text.Json;
using Godot;
using MegaCrit.Sts2.Core.Nodes.Combat;

namespace Astra;

internal sealed partial class AstraMount : IDisposable
{
    private const string Assets = "res://mods/Astra/";
    private static PackedScene scene = null!;
    private static int[] phases = [];
    private readonly NCreature owner;
    private readonly SceneTree tree;
    private readonly Node2D original;
    private readonly bool visible;
    private readonly Node2D visual;
    private readonly AnimatedSprite2D body;
    private readonly AstraDirector director;
    private readonly float baseScale;
    private int percent;
    private CanvasLayer? overlay;
    private Label? message;
    private ulong hideAt;
    private (string Clip, int Index) last;
    private bool disposed;

    internal static void Load()
    {
        LoadHurt();
        phases = JsonSerializer.Deserialize<int[]>(Godot.FileAccess.GetFileAsString(Assets + "phase_map.json")) ?? [];
        _ = new AstraDirector(phases, () => { });
        scene = GD.Load<PackedScene>(Assets + "AstraVisuals.tscn") ?? throw new InvalidDataException("Astra scene missing");
        var probe = scene.Instantiate<Node2D>();
        try
        {
            var sprite = probe.GetNode<AnimatedSprite2D>("Body");
            if (sprite.Centered || sprite.Position != new Vector2(-448, -672))
                throw new InvalidDataException("Incorrect floor anchor");
            var frames = sprite.SpriteFrames;
            foreach (var clip in new[] { "idle", "in_001", "in_032", "in_056", "in_079", "attack_3" })
            {
                int count = clip switch { "idle" => 96, "attack_3" => 87, _ => 6 };
                if (!frames.HasAnimation(clip) || frames.GetFrameCount(clip) != count ||
                    frames.GetAnimationLoop(clip) != (clip == "idle") ||
                    frames.GetAnimationSpeed(clip) != (clip == "idle" ? 24 : 96))
                    throw new InvalidDataException($"Invalid clip {clip}");
                for (int i = 0; i < count; i++)
                    if (frames.GetFrameTexture(clip, i) is not AtlasTexture { Atlas: not null } texture ||
                        texture.GetSize() != new Vector2(1024, 768))
                        throw new InvalidDataException($"Invalid {clip}/{i}");
            }
        }
        finally { probe.Free(); }
        AstraEvents.Trace("assets validated=207");
    }

    internal AstraMount(NCreature node)
    {
        owner = node;
        tree = node.GetTree();
        original = node.Body;
        visible = original.Visible;
        var host = node.Visuals;
        float height = host.Bounds.Size.Y;
        if (!visible || height <= 0 || !host.IsAncestorOf(original) || host.HasNode("AstraVisuals"))
            throw new InvalidOperationException("Unavailable original or conflicting visual");
        director = new AstraDirector(phases, () => AstraEvents.Trace("contact attack_3/030"));
        visual = scene.Instantiate<Node2D>();
        try
        {
            body = visual.GetNode<AnimatedSprite2D>("Body");
            body.Pause();
            AttachHurt();
            baseScale = height / 530f;
            percent = AstraScale.Read();
            visual.Scale = Vector2.One * (baseScale * (percent / 100f));
            visual.ZIndex = original.ZIndex;
            Draw();
            host.AddChild(visual);
            if (visual.GetParent() != host || !visual.IsInsideTree() || !body.Visible || body.SpriteFrames == null)
                throw new InvalidOperationException("Cannot display Astra");
            if (original.GetParent() == host) host.MoveChild(visual, original.GetIndex() + 1);
            original.Visible = false;
            tree.ProcessFrame += Update;
            AstraEvents.Trace($"mounted scale={visual.Scale.X:F3} position={visual.GlobalPosition} percent={percent}");
        }
        catch
        {
            original.Visible = visible;
            visual.QueueFree();
            throw;
        }
    }

    internal void Resize(InputEventKey key)
    {
        if (disposed || !owner.CanProcess() || !visual.IsVisibleInTree() ||
            AstraScale.Adjust(key, percent) is not int next) return;
        bool changed = next != percent;
        percent = next;
        visual.Scale = Vector2.One * (baseScale * (percent / 100f));
        bool saved = !changed || AstraScale.Save(percent);
        if (overlay == null)
        {
            overlay = new CanvasLayer { Name = "AstraScaleHint", Layer = 90 };
            owner.AddChild(overlay);
            var panel = new PanelContainer { MouseFilter = Control.MouseFilterEnum.Ignore };
            panel.AddThemeStyleboxOverride("panel", new StyleBoxFlat {
                BgColor = new Color("16172eed"), BorderColor = new Color("e2bd86"),
                BorderWidthBottom = 2, BorderWidthTop = 2,
                CornerRadiusTopLeft = 8, CornerRadiusTopRight = 8,
                CornerRadiusBottomLeft = 8, CornerRadiusBottomRight = 8
            });
            overlay.AddChild(panel);
            panel.SetAnchorsPreset(Control.LayoutPreset.CenterTop);
            panel.OffsetLeft = -136;
            panel.OffsetRight = 136;
            panel.OffsetTop = 102;
            panel.OffsetBottom = 154;
            message = new Label {
                HorizontalAlignment = HorizontalAlignment.Center, VerticalAlignment = VerticalAlignment.Center,
                MouseFilter = Control.MouseFilterEnum.Ignore
            };
            message.AddThemeFontSizeOverride("font_size", 26);
            message.AddThemeColorOverride("font_color", new Color("ffe4b5"));
            panel.AddChild(message);
        }
        message!.Text = $"Astra   {percent}%" + (saved ? "" : "  *");
        overlay.Visible = true;
        hideAt = Time.GetTicksMsec() + 1300;
        AstraEvents.Trace($"size percent={percent} saved={saved} anchor={visual.GlobalPosition}");
    }

    internal void Play(bool fast)
    {
        if (reaction.Visible) FinishHurt();
        director.Play(fast);
        Draw();
        AstraEvents.Trace($"swing pending={director.Pending} fast={fast}");
    }

    private void Draw()
    {
        var next = director.Exposure;
        if (next == last) return;
        if (next.Clip != last.Clip) body.Animation = next.Clip;
        body.SetFrameAndProgress(next.Index, 0);
        last = next;
    }

    private void Update()
    {
        if (disposed) return;
        try
        {
            if (!GodotObject.IsInstanceValid(owner) || !owner.IsInsideTree() || !GodotObject.IsInstanceValid(visual) ||
                !visual.IsInsideTree() || !GodotObject.IsInstanceValid(original) || !owner.Entity.IsAlive)
            {
                AstraEvents.Detach(owner);
                return;
            }
            if (overlay is { Visible: true } && Time.GetTicksMsec() >= hideAt) overlay.Visible = false;
            if (!owner.CanProcess()) return;
            if (reaction.Visible) {
                AdvanceHurt();
                return;
            }
            director.Advance(owner.GetProcessDeltaTime());
            Draw();
        }
        catch (Exception ex)
        {
            AstraEvents.Detach(owner);
            GD.PushWarning($"[Astra] removed invalid actor. {ex.Message}");
        }
    }

    public void Dispose()
    {
        if (disposed) return;
        disposed = true;
        tree.ProcessFrame -= Update;
        if (GodotObject.IsInstanceValid(overlay)) overlay!.QueueFree();
        if (GodotObject.IsInstanceValid(original)) original.Visible = visible;
        if (GodotObject.IsInstanceValid(visual))
        {
            visual.Visible = false;
            visual.QueueFree();
        }
        AstraEvents.Trace("detached");
    }
}
