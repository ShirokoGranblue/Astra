using Godot;
using MegaCrit.Sts2.Core.Modding;
using System.IO.Compression;
using System.Buffers;

namespace AstraViewport;

[ModInitializer(nameof(Init))]
public static class ViewportCapture {
    const int Bytes=1280*720*4;
    static readonly List<Task<byte[]>> Frames = new();
    static string dir="";
    static void Log(string s) => GD.Print($"ASTRA_DRIVER {Time.GetTicksMsec()} camera {s}");
    public static void Init() {
        dir=OS.GetUserDataDir();
        var args=OS.GetCmdlineArgs();
        if(!dir.Replace('\\','/').EndsWith("/AstraHurtTrial04", StringComparison.Ordinal) ||
             !args.Contains("--capture-buffered") || !args.Contains("--phase-test") ||
             !args.Contains("--force-steam=off") || !args.Contains("--astra-trial") || args.Contains("--astra-film"))return;
        RenderingServer.FramePreDraw+=Arm;
    }
    static void Arm() {
        if (!File.Exists(Path.Combine(dir,"natural","frames.csv"))) return;
        RenderingServer.FramePreDraw-=Arm;
        // Subscribe after the actor observer so GPU readback never delays its timestamps.
        RenderingServer.FramePostDraw+=Capture;
        Log("armed");
    }
    static byte[] Pack(byte[] rgba) {
        var pool=ArrayPool<byte>.Shared;
        var buf=pool.Rent(BrotliEncoder.GetMaxCompressedLength(rgba.Length));
        try {
            if(!BrotliEncoder.TryCompress(rgba,buf,out int len,0,22))throw new InvalidDataException("Brotli");
            return buf.AsSpan(0,len).ToArray();
        } finally { pool.Return(buf); }
    }
    static void Capture() {
        try {
            if(File.Exists(Path.Combine(dir,"phases","frames.csv"))) {
                RenderingServer.FramePostDraw-=Capture;
                var folder=Path.Combine(dir,"natural");
                var count=File.ReadLines(Path.Combine(folder,"frames.csv")).Count()-1;
                if(count!=Frames.Count)throw new InvalidDataException($"viewport {Frames.Count} vs table {count}");
                using var output=new BinaryWriter(File.Open(Path.Combine(folder,"frames.brpack"),FileMode.CreateNew));
                foreach(var task in Frames) {
                    var chunk=task.GetAwaiter().GetResult();
                    output.Write(chunk.Length); output.Write(chunk);
                }
                Frames.Clear();
                Log($"saved={count} bytes={output.BaseStream.Length}");
                return;
            }
            if(Frames.Count>=1200)throw new InvalidOperationException("capture overrun");
            if(Frames.Count>=8)Frames[^8].GetAwaiter().GetResult();
            using var image=((SceneTree)Engine.GetMainLoop()).Root.GetTexture().GetImage();
            if(image.GetFormat()!=Image.Format.Rgba8)image.Convert(Image.Format.Rgba8);
            var bytes=image.GetData();
            if(bytes.Length!=Bytes)throw new InvalidDataException("viewport size");
            Frames.Add(Task.Run(()=>Pack(bytes)));
        } catch(Exception e) {
            RenderingServer.FramePostDraw-=Capture;
            Log("failed "+e.Message);
        }
    }
}
