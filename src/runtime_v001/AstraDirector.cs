using System.Runtime.CompilerServices;

namespace Astra;

// A time cursor in the approved 96 Hz exposure sheet. One idle cel spans four ticks.
internal sealed class AstraDirector
{
    internal const int Contact = 35;
    internal const int End = 93;
    internal const double LeadSeconds = .155;
    internal const double FollowSeconds = .088;
    private const double TailHz = 96;
    private const double Epsilon = 1e-8;
    private readonly int[] phases;
    private readonly ConditionalWeakTable<object, object> seen = new();
    private readonly Action contact;
    private int phase;
    private double tick;
    private bool pending;
    private double tailRate;
    private double lead;
    private bool showContact;
    internal bool Attacking => phase != 0;
    internal bool Pending => pending;

    internal AstraDirector(int[] entries, Action onContact)
    {
        if (entries.Length != 96 || entries.Any(x => x is not (1 or 32 or 56 or 79)))
            throw new InvalidDataException("Invalid entry map");
        phases = entries;
        contact = onContact;
    }

    internal (string Clip, int Index) Exposure
    {
        get
        {
            if (showContact) return ("attack_3", 29);
            if (!Attacking) return ("idle", (int)(tick / 4));
            if (tick >= 6) return ("attack_3", (int)tick - 6);
            return (phase switch { 1 => "in_001", 32 => "in_032", 56 => "in_056", _ => "in_079" }, (int)tick);
        }
    }

    internal bool Play(object play)
    {
        if (!seen.TryAdd(play, this)) return false;
        if (!Attacking) Start(LeadSeconds);
        else if (!pending)
        {
            // Keep the current main cut. Only the unplayed recovery is shortened.
            pending = true;
            var remaining = End - Math.Max(tick, Contact);
            // Adjacent strikes resolve about 0.36 s apart in the normal-speed trial.
            // Shorten progressively, never skip straight to a different pose.
            tailRate = Math.Max(TailHz, remaining / (.032 + remaining * .0011));
        }
        return true;
    }

    private void Start(double seconds)
    {
        lead = seconds;
        phase = phases[(int)(tick / 4)];
        tick = 0;
        pending = false;
        tailRate = TailHz;
    }

    internal void Advance(double elapsed)
    {
        if (!(elapsed > 0) || !double.IsFinite(elapsed)) return;
        showContact = false;
        while (Attacking && elapsed > Epsilon)
        {
            bool before = tick < Contact;
            double boundary = before ? Contact : End;
            double rate = before ? Contact / lead : tailRate;
            double seconds = (boundary - tick) / rate;
            if (elapsed + Epsilon < seconds)
            {
                tick += elapsed * rate;
                return;
            }
            elapsed = Math.Max(0, elapsed - seconds);
            tick = boundary;
            if (before)
            {
                showContact = true;
                contact();
            }
            else
            {
                phase = 0;
                tick = 0;
                if (pending) Start(FollowSeconds);
            }
        }
        if (!Attacking) tick = (tick + elapsed * TailHz) % 384;
    }
}
