using Godot;

namespace Astra;

// This value scales the visual root, whose local origin is the floor anchor.
// No settings are written until a player explicitly changes the display size.
internal static class AstraScale
{
    private const string Path = "user://astra_scale.cfg";
    private const int Step = 5;
    private const int Minimum = 70;
    private const int Maximum = 150;

    internal static int Read()
    {
        using var config = new ConfigFile();
        if (config.Load(Path) != Error.Ok) return 100;
        using var value = config.GetValue("visual", "percent", 100);
        if (value.VariantType != Variant.Type.Int) return 100;
        long n = value.AsInt64();
        return n is >= Minimum and <= Maximum && n % Step == 0 ? (int)n : 100;
    }

    internal static bool Save(int percent)
    {
        using var config = new ConfigFile();
        config.SetValue("visual", "percent", percent);
        return config.Save(Path) == Error.Ok;
    }

    internal static int? Adjust(InputEventKey key, int current)
    {
        if (!key.Pressed || key.Echo || !key.CtrlPressed || key.AltPressed || key.MetaPressed)
            return null;
        var code = key.Keycode == Key.None ? key.PhysicalKeycode : key.Keycode;
        return code switch
        {
            Key.Equal or Key.Plus or Key.KpAdd => Math.Min(Maximum, current + Step),
            Key.Minus or Key.KpSubtract => Math.Max(Minimum, current - Step),
            Key.Key0 or Key.Kp0 => 100,
            _ => null
        };
    }
}
