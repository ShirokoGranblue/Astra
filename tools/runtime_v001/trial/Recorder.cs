using Godot;
using MegaCrit.Sts2.Core.Nodes.Rooms;

namespace AstraTrialDriver;

// Only the isolated local trial driver can start a recording. Never distributed with the skin.
internal sealed class Recorder : IDisposable
{
    private readonly string folder;
    private readonly ulong begin = Time.GetTicksUsec();
    private int frames;
    private bool closed;
    private readonly StreamWriter times;
    private readonly FileStream pixels;

    public Recorder()
    {
        folder = Path.Combine(OS.GetUserDataDir(), "film_" + DateTime.UtcNow.ToString("yyyyMMdd_HHmmss_fff"));
        Directory.CreateDirectory(folder);
        times = new StreamWriter(Path.Combine(folder, "frames.csv"));
        times.WriteLine("index,us,clip,cel");
        pixels = File.Open(Path.Combine(folder, "capture.rgba"),FileMode.CreateNew);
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
            if (image.GetWidth() > 1930 || image.GetHeight() > 1090)
                throw new InvalidOperationException("Unexpected viewport size");
            if (frames == 0) GD.Print($"ASTRA_FILM {image.GetWidth()}x{image.GetHeight()} {image.GetFormat()}");
            if (image.GetFormat()!=Image.Format.Rgba8) image.Convert(Image.Format.Rgba8);
            pixels.Write(image.GetData());
            var body = NCombatRoom.Instance?.FindChild("AstraVisuals", true, false)?.GetNodeOrNull<AnimatedSprite2D>("Body");
            times.WriteLine($"{frames},{now},{body?.Animation},{body?.Frame}");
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
        pixels.Dispose();
        times.Dispose();
        GD.Print($"ASTRA_FILM frames={frames}");
    }
}
