using Godot;
using System.Globalization;

namespace AstraTrialDriver;
internal sealed class Recorder : IDisposable {
    readonly StreamWriter times;
    readonly FileStream? pixels;
    readonly Node2D rig;
    readonly AnimatedSprite2D body;
    int frames;
    int hit;
    bool visible;
    int lastCel;
    bool closed;
    readonly int layerMin,layerMax;
    public Recorder(string name,Node2D rig,AnimatedSprite2D body,bool film) {
        this.rig=rig; this.body=body;
        var layers=rig.FindChildren("Ink_*","Sprite2D",true,false).Cast<Sprite2D>();
        layerMin=layers.Min(s=>s.ZIndex);layerMax=layers.Max(s=>s.ZIndex);
        string dir=Path.Combine(OS.GetUserDataDir(),name);
        Directory.CreateDirectory(dir);
        times=new StreamWriter(File.Open(Path.Combine(dir,"frames.csv"),FileMode.CreateNew));
        times.WriteLine("index,us,clip,cel,hit,event,base_x,base_y,kick,local_x,local_y,layer_min,layer_max");
        if(film)pixels=File.Open(Path.Combine(dir,"capture.rgba"),FileMode.CreateNew);
        RenderingServer.FramePostDraw+=Frame;
    }
    void Frame() {
        if (closed)return;
        ulong now=Time.GetTicksUsec();
        try {
            if(!rig.IsInsideTree()||frames>2400||body.Visible==rig.Visible)throw new Exception("invalid clip");
            bool active=rig.Visible;
            int n=active?rig.GetMeta("cel").AsInt32():body.Frame;
            int id=rig.GetMeta("hit").AsInt32();
            var pos=rig.GlobalPosition;
            float kick=active?rig.GetMeta("kick").AsSingle():0;
            var local=active?rig.Position:body.Position+new Vector2(448,672);
            string clip=active?"hurt_1":body.Animation.ToString();
            string mark=id!=hit?(visible?"pulse":"start"):active&&lastCel<7&&n>=7?"strike":
                !active&&visible?"return":"";
            if(mark!="")GD.Print($"TRIAL_VIEW {now} {mark} id={id} n={n} prev={lastCel}");
            if (pixels!=null) {
                var root=((SceneTree)Engine.GetMainLoop()).Root;
                using var img=root.GetTexture().GetImage();
                if(img.GetWidth()!=1280 || img.GetHeight()!=720)
                    throw new Exception($"Unexpected viewport {img.GetSize()}");
                if(img.GetFormat()!=Image.Format.Rgba8)img.Convert(Image.Format.Rgba8);
                pixels.Write(img.GetData());
            }
            times.WriteLine(FormattableString.Invariant($"{frames},{now},{clip},{n},{id},{mark},{pos.X:F3},{pos.Y:F3},{kick:F3},{local.X},{local.Y},{layerMin},{layerMax}"));
            hit=id;visible=active;lastCel=n;frames++;
        } catch (Exception ex) { GD.Print($"TRIAL_VIEW failed {ex.Message}");Dispose(); }
    }
    public void Dispose() {
        if(closed)return;
        closed=true;
        RenderingServer.FramePostDraw-=Frame;
        times.Dispose();pixels?.Dispose();
        GD.Print($"TRIAL_VIEW frames={frames}");
    }
}
