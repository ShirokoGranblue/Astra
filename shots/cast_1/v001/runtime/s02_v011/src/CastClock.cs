using System;

namespace Astra;

// Distinguish elapsed time since the last card from the pose sampled in cast_1.
internal sealed class CastClock
{
    internal const double Grip=.55, Fall=.8625, End=117.8/96;
    private double sinceCard, from, span, drainRate;
    private int issued;
    private string? pending;
    internal string State { get; private set; } = "idle";
    internal bool Active => State!="idle";
    internal int Serial { get; private set; }
    internal string Name { get; private set; } = "";
    internal double Time { get; private set; }
    internal double BodyTime => Time;
    internal int Cel => Math.Min(117,(int)Math.Floor(Time*96+(Time+.0000001>=.3?.2:0)+.000001));

    internal void Cancel()
    {
        pending=null;
        State="idle";
        Serial=0;
        Name="";
        Time=sinceCard=span=0;
    }

    private void Start(string name)
    {
        Name=name;
        Serial=++issued;
        Time=sinceCard=0;
        span=0;
        State="raise";
    }
    internal void Request(string name)
    {
        if (!Active) { Start(name); return; }
        if (State is "lower" or "drain") {
            // Once the arm is down, do not snap it back up. Finish this descent once.
            pending=name;
            if (State=="lower") {
                State="drain";
                drainRate=Math.Max(1,(End-Time)/.135);
            }
            return;
        }
        Name=name;
        Serial=++issued;
        sinceCard=0;
        // Keep the current pose. An early request never accelerates closing the fist.
        from=Math.Max(Grip,Time);
        span=Fall-Math.Max(0,Grip-Time);
    }

    // Remap only the original closed-fist poses. A long sequence can breathe
    // around the middle of the hold without running out of animation.
    private double HeldPose(double left)
    {
        double u=Math.Clamp(1-left/span,0,1);
        double direct=from+(Fall-from)*u;
        double x=2*u-1;
        double breath=.705+((x<0 ? from : Fall)-.705)*x*x;
        double weight=Math.Clamp((span-(Fall-Grip))/.4,0,1);
        return Math.Min(Fall-.0001,direct+(breath-direct)*weight);
    }

    internal void Advance(double dt)
    {
        if (!Active || !double.IsFinite(dt) || dt<=0) return;
        if (State=="drain") {
            Time+=Math.Min(dt,1.0/30)*drainRate;
            if (Time+1e-9>=End) { Start(pending!); pending=null; }
            return;
        }
        sinceCard+=dt;
        if (sinceCard+1e-9>=Fall) {
            if (Time<Grip) {
                // Even a stall across both boundaries must show the completed fist.
                State="hold";
                Time=Grip;
                sinceCard=Fall;
                return;
            }
            Time=sinceCard;
            if (Time+1e-9>=End) {
                Cancel();
            } else State="lower";
            return;
        }
        double next=Time+dt;
        if (next+1e-9<Grip) {
            Time=next;
            State=Time+1e-9<.3 ? "raise" : "close";
            return;
        }
        State="hold";
        Time=span>0 ? HeldPose(Fall-sinceCard) : sinceCard;
    }
}
