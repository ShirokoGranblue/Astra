namespace Astra;

// A time cursor in the approved 96 Hz exposure sheet. One idle cel spans four ticks.
internal sealed class AstraDirector
{
    internal const int Contact = 35;
    internal const int End = 93;
    internal const double LeadSeconds = .155;
    internal const double FollowSeconds = .088;
    private const double BurstHalfSeconds = .050;
    private const double TailHz = 96;
    private const double Epsilon = 1e-8;
    private readonly int[] phases;
    private readonly Action contact;
    private int phase;
    private double tick;
    private readonly Queue<bool> pending = new();
    private bool burst;
    private double tailRate;
    private double lead;
    private bool showContact;
    internal bool Attacking => phase != 0;
    internal int Pending => pending.Count;
    internal static bool IsAttackTrigger(string name) => name is "Attack" or "heavyAttack";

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

    internal void ReturnToIdle() {
        if (Attacking || pending.Count != 0) throw new InvalidOperationException("Cannot discard attack");
        showContact = false;
        tick = 4; // skip i001, shared with the last pose
    }

    internal void Play(bool fast = false)
    {
        if (!Attacking)
        {
            Start(LeadSeconds, fast);
            return;
        }
        // Several native attacks can arrive in one game frame at instant speed.
        pending.Enqueue(fast);
        if (pending.Count > 1) burst = true;
        ShortenRecovery();
    }

    private void ShortenRecovery()
    {
        var remaining = End - Math.Max(tick, Contact);
        var seconds = .032 + remaining * .0011;
        if (pending.Peek()) seconds *= .5;
        if (burst) seconds = Math.Min(seconds, BurstHalfSeconds);
        tailRate = Math.Max(tailRate, remaining / seconds);
    }

    private void Start(double seconds, bool fast)
    {
        // Fast mode halves the game's attack wait. Idle stays on its own 24 fps clock.
        lead = fast ? seconds * .5 : seconds;
        if (burst) lead = Math.Min(lead, BurstHalfSeconds);
        phase = phases[(int)(tick / 4)];
        tick = 0;
        tailRate = fast ? TailHz * 2 : TailHz;
        if (pending.Count > 0) ShortenRecovery();
        else burst = false;
    }

    internal void Advance(double elapsed)
    {
        if (!(elapsed > 0) || !double.IsFinite(elapsed)) return;
        // Draw a distinct cut and a separating pose even after a long render stall.
        if (pending.Count > 0) elapsed = Math.Min(elapsed, 1.0 / 30);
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
                if (pending.TryDequeue(out var fast)) Start(FollowSeconds, fast);
            }
        }
        if (!Attacking) tick = (tick + elapsed * TailHz) % 384;
    }
}
