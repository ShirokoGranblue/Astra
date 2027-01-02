namespace Astra;

// Always use the normal entry, recovery and follow-up at 69 source ticks/s.
internal sealed class UppercutClock
{
    internal const double AttackRate = 1.15;
    internal const double Contact = 14, End = 72;
    internal const double SourceHz = 60;
    private const double Eps = 1e-8;
    private const double Turn = 52, Reentry = 8;
    private readonly Action contact;
    private readonly Action returned;
    private double tick;
    private const double Hz = SourceHz * AttackRate;
    private double recoveryHz;
    private bool hit;
    private bool exposeHit;
    internal bool Attacking { get; private set; }
    internal int Sequence { get; private set; }
    internal double Sample => exposeHit ? Contact : tick;
    internal int Pending { get; private set; }

    internal UppercutClock(Action onContact, Action onIdle)
    {
        contact = onContact;
        returned = onIdle;
    }

    internal void Cancel()
    {
        Pending = 0;
        Attacking = hit = exposeHit = false;
        tick = 0;
    }

    internal void Play()
    {
        if (!Attacking) Start(0);
        else
        {
            Pending++;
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
        Pending--;
        Start(from);
    }

    // After the normal turnaround, a late follow-up starts from the full entry.
    private void PlanRecovery()
    {
        if (tick >= Turn) Next(0);
        else recoveryHz = Math.Max(Hz, (Turn - tick) * Hz / 4);
    }

    internal void Advance(double seconds)
    {
        if (seconds <= 0 || !double.IsFinite(seconds)) return;
        exposeHit = false;
        if (Pending > 0) seconds = Math.Min(seconds, 1.0/30);
        while (Attacking && seconds > Eps)
        {
            bool chaining = hit && Pending != 0;
            double limit = !hit ? Contact : chaining ? Turn : End;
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
            else if (chaining) Next(Reentry);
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
