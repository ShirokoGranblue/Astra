namespace Astra;

// A time cursor in the approved 96 Hz exposure sheet. One idle cel spans four ticks.
internal sealed class AstraDirector
{
    internal const int Contact = 35;
    internal const int End = 93;
    internal const double LeadSeconds = .155;
    internal const double FollowSeconds = .088;
    internal const int DeathFrames = 72;
    internal const int EntryFrames = 6;
    internal const int DeathFps = 24;
    // SpriteFrames keeps the authored rate. The terminal clock does not
    // inherit the attack's Fast setting or the queued-strike speed.
    internal const double DeathSpeed = 1.3;
    internal static IReadOnlyList<int> DeathVariants { get; } = [19, 26, 32, 44, 56, 68, 79, 87];
    private const double BurstHalfSeconds = .050;
    private const double TailHz = 96;
    private const double Epsilon = 1e-8;
    private readonly int[] phases;
    private readonly int[] deathPhases;
    private readonly Action contact;
    private int phase;
    private string? deathEntry;
    private double tick;
    private readonly Queue<bool> pending = new();
    private bool burst;
    private double tailRate;
    private double lead;
    private bool showContact;
    internal UppercutClock? Uppercut { get; }
    internal bool Rising => Uppercut?.Attacking == true;
    internal int EntryIdle { get; private set; }
    private bool uppercutNext = true;
    internal bool Attacking => phase != 0 || Rising;
    // Read the existing exposure clock directly. The rig already contains the
    // six entry poses, so neither the intro nor the speed is applied twice.
    internal (string Clip, double Position)? Slash
    {
        get
        {
            if (Dead || Rising || Casting || (phase == 0 && !showContact)) return null;
            string clip = phase switch
            {
                32 => "attack_3_032", 56 => "attack_3_056", 79 => "attack_3_079", _ => "attack_3"
            };
            return (clip, (showContact ? Contact : tick) / TailHz);
        }
    }
    internal CastClock Cast { get; } = new();
    internal bool Casting => Cast.Active;
    private string? castAfterSwing;
    internal bool Dead => deathEntry != null;
    internal int Pending => pending.Count + (Uppercut?.Pending ?? 0);
    internal static bool IsAttackTrigger(string name) => name is "Attack" or "heavyAttack";

    internal const int HurtLast = 55;
    // A slow render can cross the entire final exposure. Show the seam once
    // before handing off to idle 002, without extending a normal hit.
    internal static int HurtExposure(int due, int previous) =>
        previous < HurtLast ? Math.Min(due, HurtLast) : due;

    internal AstraDirector(int[] entries, int[] deathEntries, Action onContact, UppercutClock? uppercut = null)
    {
        if (entries.Length != 96 || entries.Any(x => x is not (1 or 32 or 56 or 79)))
            throw new InvalidDataException("Invalid entry map");
        if (deathEntries.Length != 96 || deathEntries.Any(x => x != 1 && !DeathVariants.Contains(x)))
            throw new InvalidDataException("Invalid death entry map");
        phases = entries;
        deathPhases = deathEntries;
        contact = onContact;
        Uppercut = uppercut;
    }

    internal static string DeathClip(int entry) => entry == 1 ? "die_1" : $"die_in_{entry:000}";

    internal void Die()
    {
        if (Dead) return;
        var source = Exposure;
        deathEntry = DeathClip(source.Clip == "idle" ? deathPhases[source.Index] : 1);
        phase = 0;
        Uppercut?.Cancel();
        Cast.Cancel();
        castAfterSwing = null;
        tick = 0;
        pending.Clear();
        burst = showContact = false;
    }

    internal void Revive()
    {
        if (!Dead) return;
        deathEntry = null;
        tick = 0;
    }

    internal (string Clip, int Index) Exposure
    {
        get
        {
            if (deathEntry != null)
            {
                // Entry cels replace slots 0–5 of the common take, with no extra lead-in.
                int frame = (int)(tick * DeathFps / TailHz + Epsilon);
                return (frame < EntryFrames ? deathEntry : "die_1", frame);
            }
            if (Casting) return ("cast_1", Cast.Cel);
            if (Rising) return ("attack_2", (int)Uppercut!.Sample);
            if (showContact) return ("attack_3", 29);
            if (!Attacking) return ("idle", (int)(tick / 4));
            if (tick >= 6) return ("attack_3", (int)tick - 6);
            return (phase switch { 1 => "in_001", 32 => "in_032", 56 => "in_056", _ => "in_079" }, (int)tick);
        }
    }

    internal void ReturnToIdle()
    {
        if (Dead || Attacking || Casting || pending.Count != 0)
            throw new InvalidOperationException("Only a hurt reaction can yield to idle here");
        showContact = false;
        tick = 4; // Hurt 0055 shares idle i001. Resume breathing at i002.
    }

    internal void PlayCast(string name)
    {
        if (Dead) return;
        // A live attack must still reach every native contact. Coalesce spells
        // received during that chain into one lift when its recovery finishes.
        if (Attacking) castAfterSwing = name;
        else Cast.Request(name);
    }

    private void ResumeCast()
    {
        if (Attacking || Dead || castAfterSwing == null) return;
        Cast.Request(castAfterSwing);
        castAfterSwing = null;
    }

    internal void Play(bool fast = false)
    {
        if (Dead) return;
        if (Casting)
        {
            Cast.Cancel();
            tick = 0;
        }
        // Alternate at idle boundaries. Keep a live chain on its own
        // recovery path even if several native triggers arrive together.
        if (Rising)
        {
            Uppercut!.Play(fast);
            return;
        }
        if (!Attacking)
        {
            if (uppercutNext && Uppercut != null)
            {
                EntryIdle = (int)(tick/4);
                uppercutNext = false;
                Uppercut.Play(fast);
                return;
            }
            uppercutNext = true;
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

    internal void Advance(double elapsed, bool alive = true, bool firstDrawComplete = true)
    {
        if (!(elapsed > 0) || !double.IsFinite(elapsed)) return;
        if (Dead)
        {
            // A lethal callback can run between frames. Wait for F0, then
            // spend at most one cel per draw even if an impact stalls rendering.
            if (!firstDrawComplete) return;
            elapsed = Math.Min(elapsed, 1.0 / (DeathFps * DeathSpeed));
            tick = Math.Min((DeathFrames - 1) * TailHz / DeathFps, tick + elapsed * TailHz * DeathSpeed);
            return;
        }
        // HP can reach zero before death prevention has run. Hold the current cel
        // until HP recovers or StartDeathAnim commits the terminal transition.
        if (!alive) return;
        if (Casting)
        {
            Cast.Advance(elapsed);
            if (!Casting) tick = 1; // Last cast exposure already showed idle 001 for one tick.
            return;
        }
        if (Rising)
        {
            Uppercut!.Advance(elapsed);
            if (!Rising) tick = Uppercut.Sample * 4;
            ResumeCast();
            return;
        }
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
                if (Dead) return;
            }
            else
            {
                phase = 0;
                tick = 0;
                if (pending.TryDequeue(out var fast)) Start(FollowSeconds, fast);
            }
        }
        if (!Attacking) tick = (tick + elapsed * TailHz) % 384;
        ResumeCast();
    }
}
