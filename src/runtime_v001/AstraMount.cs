using System.Text.Json;
using Godot;
using MegaCrit.Sts2.Core.Entities.Cards;
using MegaCrit.Sts2.Core.Nodes.Combat;

namespace Astra;

internal sealed class AstraMount : IDisposable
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
    private (string Clip, int Index) last;
    private bool disposed;

    internal static void Load()
    {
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
            visual.Scale = Vector2.One * (height / 530f);
            visual.ZIndex = original.ZIndex;
            Draw();
            host.AddChild(visual);
            if (visual.GetParent() != host || !visual.IsInsideTree() || !body.Visible || body.SpriteFrames == null)
                throw new InvalidOperationException("Cannot display Astra");
            if (original.GetParent() == host) host.MoveChild(visual, original.GetIndex() + 1);
            original.Visible = false;
            tree.ProcessFrame += Update;
            AstraEvents.Trace($"mounted scale={visual.Scale.X:F3} position={visual.GlobalPosition}");
        }
        catch
        {
            original.Visible = visible;
            visual.QueueFree();
            throw;
        }
    }

    internal void Play(CardPlay play)
    {
        if (director.Play(play))
        {
            Draw();
            AstraEvents.Trace($"swing pending={director.Pending}");
        }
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
            if (!owner.CanProcess()) return;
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
        if (GodotObject.IsInstanceValid(original)) original.Visible = visible;
        if (GodotObject.IsInstanceValid(visual))
        {
            visual.Visible = false;
            visual.QueueFree();
        }
        AstraEvents.Trace("detached");
    }
}
