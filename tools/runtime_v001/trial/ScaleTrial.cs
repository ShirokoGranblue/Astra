using Godot;
using MegaCrit.Sts2.Core.Entities.Players;

namespace AstraTrialDriver;

internal static class ScaleTrial
{
    internal static async Task Run(Player player, Func<double,Task> wait)
    {
        var owner = player.Creature.GetCreatureNode()!;
        var host = owner.Visuals;
        var visual = host.GetNode<Node2D>("AstraVisuals");
        var sprite = visual.GetNode<AnimatedSprite2D>("Body");
        var bounds = host.Bounds.GetRect();
        float unit = bounds.Size.Y / 530f;
        bool restart = OS.GetCmdlineArgs().Contains("--astra-scale-restart");
        var root = ((SceneTree)Engine.GetMainLoop()).Root;
        var folder = Path.Combine(OS.GetUserDataDir(), restart ? "resume" : "sizes");
        Directory.CreateDirectory(folder);

        void Press(Key code, int count = 1, bool ctrl = true, bool echo = false)
        {
            for (int i=0; i<count; ++i)
            {
                using var press = new InputEventKey { Keycode=code, CtrlPressed=ctrl, Pressed=true, Echo=echo };
                using var release = new InputEventKey { Keycode=code, CtrlPressed=ctrl, Pressed=false };
                Input.ParseInputEvent(press);
                Input.ParseInputEvent(release);
            }
        }

        async Task Check(string name, int expected)
        {
            await wait(.12);
            var feet = sprite.Transform * new Vector2(448,672);
            var scale = visual.Scale.X / unit;
            var label = owner.GetNodeOrNull<CanvasLayer>("AstraScaleHint");
            GD.Print($"ASTRA_SIZE {name} percent={Math.Round(scale*100)} local={visual.Position} floor={feet} bounds={host.Bounds.GetRect()} hint={label?.Visible}");
            if (Math.Abs(scale * 100 - expected) > .01 || visual.Position != Vector2.Zero ||
                !feet.IsZeroApprox() || visual.Scale.X != visual.Scale.Y || bounds != host.Bounds.GetRect() ||
                !visual.IsVisibleInTree()) throw new Exception($"size validation {name}");
            if (name is "start" or "plain")
            {
                if (label is { Visible:true }) throw new Exception("size hint without input");
            }
            else if (label is not { Visible:true }) throw new Exception("size hint missing");
            using var image = root.GetTexture().GetImage();
            if (image.SavePng(Path.Combine(folder, name+".png")) != Error.Ok) throw new IOException("capture");
            await wait(.37);
        }

        await Check("start", restart ? 120 : 100);
        if (!restart)
        {
            Press(Key.Minus, ctrl:false);
            Press(Key.Equal, echo:true);
            await Check("plain",100);
            Press(Key.Minus, 8);
            await Check("min",70);
            Press(Key.Key0);
            await Check("reset",100);
            Press(Key.Equal, 12);
            await Check("max",150);
            Press(Key.KpSubtract);
            await Check("step",145);
            Press(Key.Kp0);
            Press(Key.KpAdd, 4);
            await Check("saved",120);
        }
        else
        {
            Press(Key.Key0);
            await Check("reset",100);
        }
        await wait(1.1);
        if (owner.GetNode<CanvasLayer>("AstraScaleHint").Visible)
            throw new Exception("size hint did not clear");
        GD.Print("ASTRA_SIZE PASS");
    }
}
