using Godot;
namespace Astra;

// Native Fast changes damage spacing. The hurt clip always runs at 24 x 1.5.
internal sealed partial class AstraMount {
    private static PackedScene hitScene = null!;
    private Node2D reaction = null!;
    private AnimationPlayer animator = null!;
    private int serial, cel = -1;
    private ulong stamp;
    private const double HurtHz = 36;
    // 0055 settles the tail. 0056..0071 are the nearly still hold in the master.
    private const int IdleCut = AstraDirector.HurtLast + 1;
    private const double RecoilTicks = 6;
    private double startCel, speed;
    private bool follow;
    private Bone2D spine = null!, neck = null!, shoulder = null!;
    private float lastSpine, lastNeck, lastShoulder;
    private static void LoadHurt() {
        // The skeleton and all three pages are in the mod's own Astra.pck.
        hitScene = GD.Load<PackedScene>("res://AstraHurt/Hurt1.tscn")
            ?? throw new InvalidDataException("Hurt scene missing");
    }
    private void AttachHurt() {
        reaction = hitScene.Instantiate<Node2D>();
        reaction.Visible = false;
        visual.AddChild(reaction);
        var sprites = reaction.FindChildren("Ink_*","Sprite2D",true,false).Cast<Sprite2D>().ToArray();
        if(sprites.Length!=28 || sprites.Min(x=>x.ZIndex)<0)throw new InvalidDataException("Unsafe battle Z");
        spine = reaction.GetNode<Bone2D>("Skeleton2D/Pelvis/Spine");
        neck = spine.GetNode<Bone2D>("Neck");
        shoulder = spine.GetNode<Bone2D>("RightShoulder");
        animator = reaction.GetNode<AnimationPlayer>("AnimationPlayer");
        var clip = animator.GetAnimation("hurt_1");
        if (clip == null || Math.Abs(clip.Length-2)>0.00001 || reaction.Position != Vector2.Zero)
            throw new InvalidDataException("Hurt anchor or timing mismatch");
        animator.Play("hurt_1");
        animator.Pause();
        animator.Seek(0,true);
        reaction.SetMeta("cel",0);
        reaction.SetMeta("hit",0);
        AstraEvents.Trace($"rig length={clip.Length} tracks={clip.GetTrackCount()} P={reaction.Position}");
    }
    internal void Hit(bool fastForTrace) {
        if (disposed || director.Dead) return;
        if (director.Attacking) { AstraEvents.Trace("hit coveredByAttack"); return; }
        if (director.Casting) { AstraEvents.Trace("hit coveredByCast"); return; }
        reviveFadeRemaining = 0;
        int from = reaction.Visible ? cel : -1;
        stamp = Time.GetTicksUsec();
        serial++;
        reaction.SetMeta("hit",serial);
        AstraEvents.Trace($"onhit id={serial} us={stamp} fast={fastForTrace} idle={director.Exposure.Index+1} from={from} rate={HurtHz}");
        HideRig();
        body.Visible=false;
        reaction.Visible=true;
        cel=-1;
        // Frames 0..6 were an effects-only lead-in. The existing idle already
        // supplies the anticipation. Sync the first actual wince to the native hit.
        follow = from>=7 && from<=37;
        startCel = follow ? from : 7;
        speed = startCel < 15 ? 1 : startCel < 21 ? .42 : startCel < 25 ? .24 : .08;
        ShowHurt((int)startCel,0);
    }
    private void ShowHurt(int index, double ticks) {
        // Reuse the spine and arms on the current pose. Never stack relative
        // corrections or rewind to the neutral face between closely spaced hits.
        if (index!=cel) {
            cel=index;
            animator.Seek((index+.0001)/HurtHz,true);
            lastSpine=spine.Rotation;
            lastNeck=neck.Rotation;
            lastShoulder=shoulder.Rotation;
            reaction.SetMeta("cel",index);
            if (index==7 || index==19 || index==24 || index==39 || index==IdleCut-1)
                AstraEvents.Trace($"pose hit={serial} n={index} us={Time.GetTicksUsec()}");
        }
        double t=Math.Clamp(ticks/RecoilTicks,0,1);
        float kick=follow ? (float)((1-t)*(1-t)*(1+2*t)) : 0;
        // A short recoil local to the upper body, in radians. Feet and P stay fixed.
        spine.Rotation=lastSpine-.037f*kick;
        neck.Rotation=lastNeck+.098f*kick;
        shoulder.Rotation=lastShoulder+.084f*kick;
        reaction.SetMeta("kick",kick);
    }
    private void AdvanceHurt() {
        double ticks=(Time.GetTicksUsec()-stamp)*HurtHz/1e6;
        // Resume full progression as soon as the upper-body pulse ends.
        double portion=Math.Min(RecoilTicks,ticks);
        int index=AstraDirector.HurtExposure((int)(startCel+speed*portion+ticks-portion),cel);
        if(index>=IdleCut) FinishHurt();
        else ShowHurt(index,ticks);
    }
    private void FinishHurt() {
        director.ReturnToIdle();
        Draw();
        reaction.Visible=false;
        AstraEvents.Trace($"return hit={serial} us={Time.GetTicksUsec()} from={cel} idle={director.Exposure.Index+1}");
    }
}
