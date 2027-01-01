namespace Astra;

// Both modes use the same 69 source ticks/s. Only entry and chain cuts differ.
internal sealed class UppercutClock
{
    internal const double AttackRate = 1.15;
    internal const double Contact = 14, End = 72;
    internal const double SourceHz = 60;
    private const double Eps = 1e-8;
    // Fast ironclad has about 75 ms from Attack to damage. A009 to A014
    // takes 72.46 ms, while retaining the full blade sweep and recovery.
    private const double FastEntry = 9, FastTurn = 45, FastReentry = 11.5;
    private readonly Queue<bool> pending = new();
    private readonly Action contact;
    private readonly Action returned;
    private double tick;
    private const double Hz = SourceHz * AttackRate;
    private double recoveryHz, turn, reentry;
    private bool hit;
    private bool exposeHit;
    internal bool Attacking { get; private set; }
    internal int Sequence { get; private set; }
    internal double Sample => exposeHit ? Contact : tick;
    internal int Pending => pending.Count;

    internal UppercutClock(Action onContact, Action onIdle)
    {
        contact = onContact;
        returned = onIdle;
    }

    internal void Cancel()
    {
        pending.Clear();
        Attacking = hit = exposeHit = false;
        tick = 0;
    }

    internal void Play(bool fast)
    {
        if (!Attacking) Start(fast ? FastEntry : 0);
        else
        {
            pending.Enqueue(fast);
            if (hit && Pending == 1) PlanRecovery();
        }
    }

    private void Start(double from)
    {
        Sequence++;
        Attacking = true;
        hit = false;
        tick = from;
    }

    private void Next(double from)
    {
        pending.Dequeue();
        Start(from);
    }

    // Same return speed as before. On a fast follow-up, start the next
    // upswing while the blade is still down and forward (A045 -> A011.5).
    private void PlanRecovery()
    {
        bool fast = pending.Peek();
        turn = fast ? FastTurn : 52;
        reentry = fast ? FastReentry : 8;
        if (tick >= turn) Next(fast ? FastEntry : 0);
        else recoveryHz = Math.Max(Hz, (52 - tick) * Hz / 4);
    }

    internal void Advance(double seconds)
    {
        if (seconds <= 0 || !double.IsFinite(seconds)) return;
        exposeHit = false;
        if (Pending > 0) seconds = Math.Min(seconds, 1.0/30);
        while (Attacking && seconds > Eps)
        {
            bool chaining = hit && Pending != 0;
            double limit = !hit ? Contact : chaining ? turn : End;
            double clock = chaining ? recoveryHz : Hz;
            double time = (limit - tick) / clock;
            if (seconds + Eps < time)
            {
                tick += seconds * clock;
                return;
            }
            seconds = Math.Max(0, seconds - time);
            tick = limit;
            if (!hit)
            {
                hit = exposeHit = true;
                contact();
                if (Pending != 0) PlanRecovery();
            }
            else if (chaining) Next(reentry);
            else
            {
                Attacking = exposeHit = false;
                tick = 0;
                returned();
            }
        }
        if (!Attacking) tick = (tick + seconds * 24) % 96;
    }
}
