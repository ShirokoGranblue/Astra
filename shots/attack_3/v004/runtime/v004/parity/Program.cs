using System.Text.Json;
using Old = Legacy.AstraDirector;
using New = Astra.AstraDirector;

var phases = ReadMap("phase_map");
var deaths = ReadMap("die_map");
static int[] ReadMap(string name) =>
    JsonSerializer.Deserialize<int[]>(File.ReadAllText(Path.Combine(AppContext.BaseDirectory, name + ".json")))!;

int cases = 0, samples = 0, hitsUp = 0, hitsDown = 0, returns = 0, terminal = 0;
int casts = 0, queued = 0, actions = 0, negative = 0, exact = 0;
int[] rates = [30, 60, 120, 144];
(double gap, int count)[] chains = [(0,1), (0,6), (.025,6), (.075,3), (.15,3), (.195,3), (.38,2), (.70,2)];
foreach (int hz in rates)
foreach (bool rising in new[] {false,true})
for (int phase = 0; phase < 96; phase++)
{
    foreach (var (gap,count) in chains)
    {
        var pair = Create();
        if (hz==60 && phase==0 && count==6 && gap==0) pair.Trace = [];
        for(int i=0; i<count; ++i)
        {
            if(i>0) pair.Wait(gap);
            pair.Play();
            if (pair.Actor.Rising != rising) throw new Exception("Unexpected chain switch");
        }
        pair.Wait(4);
        if (pair.UpperHits+pair.SlashHits!=count) throw new Exception("Missing or extra contact");
        if (pair.Trace != null)
            Console.WriteLine($"Same draw, six {(rising ? "uppercuts" : "slashes")} at {hz} Hz, contacts and idle in ms: {string.Join(", ", pair.Trace)}");
        CheckIdle(pair);
        if (count>1) queued++;
    }

    // The ordinary single-attack clock must cross both boundaries at the original times.
    var once = Create();
    double contact = rising ? 14d/69 : .155;
    double end = rising ? 72d/69 : .155+58d/96;
    once.Play();
    once.Step(contact-.000001);
    if (once.UpperHits+once.SlashHits!=0) throw new Exception("Early hit");
    once.Step(.000001);
    if (once.UpperHits+once.SlashHits!=1) throw new Exception("Late hit");
    once.Step(end-contact-.000001);
    if (!once.Actor.Attacking) throw new Exception("Early idle");
    once.Step(.000001);
    CheckIdle(once);
    if (hz==60 && phase==0)
        Console.WriteLine($"Boundary {(rising ? "uppercut" : "slash")}: contact={1000*contact:F6} ms, idle={1000*end:F6} ms");
    exact++;

    // Fire a spell during a queued attack, renew during the hold, then interrupt
    // it with the other attack. Include a stall and a held-zero-HP frame.
    var combo=Create();
    combo.Play();
    combo.Step(.041);
    combo.Play();
    combo.Cast("PowerUp");
    combo.Step(.180,alive:false);
    combo.Step(.141);
    for(int i=0; i<3*hz && !combo.Actor.Casting; i++) combo.Step(1d/hz);
    if (!combo.Actor.Casting) throw new Exception("Queued spell missing");
    combo.Wait(.62);
    combo.Cast("BattleTrance");
    combo.Step(.028);
    combo.Play();
    if (combo.Actor.Casting || combo.Actor.Rising==rising) throw new Exception("Spell interruption");
    combo.Wait(1.4);
    combo.HurtReturn();
    combo.Wait(4.16);
    CheckIdle(combo);
    casts++;

    // Preempt the live attack or a pending chain and reject triggers until revival.
    var dying=Create();
    dying.Play();
    dying.Play();
    dying.Cast("PowerUp");
    dying.Wait(phase%2==0 ? .071 : .229);
    dying.Die();
    dying.Step(.2,false,false);
    if (dying.Actor.Exposure.Index!=0) throw new Exception("Missed first death frame");
    dying.Play();
    dying.Wait(3.0);
    if (dying.Actor.Exposure!=("die_1",71) || dying.Actor.Pending!=0) throw new Exception("Terminal lock");
    dying.Revive();
    dying.Play();
    dying.Wait(1.5);
    CheckIdle(dying);
    terminal++;

    // Prove the checker rejects the previous Fast shortcut. A former Fast
    // uppercut starts at key 9. The diagonal slash differs on the next draw.
    var control=Create();
    try
    {
        control.Play(oldFast:true);
        control.Step(1d/hz);
        throw new Exception("Fast negative control did not diverge");
    }
    catch (Difference) { negative++; }

    Pair Create() => new(phases,deaths,hz,phase,rising);
    void CheckIdle(Pair pair)
    {
        if (pair.Actor.Exposure.Clip!="idle" || pair.Actor.Pending!=0 || pair.Actor.Dead ||
            pair.Actor.Casting || pair.Actor.Attacking) throw new Exception("Idle handoff");
        cases++;
        samples+=pair.Samples;
        actions+=pair.Actions;
        returns+=pair.Returns;
        hitsUp+=pair.UpperHits;
        hitsDown+=pair.SlashHits;
    }
}
Console.WriteLine($"PASS samples={samples}, scenarios={cases}, requests={actions}, upper={hitsUp}, slash={hitsDown}, returns={returns}");
Console.WriteLine($"PASS chains={queued} exact={exact} spell={casts} death={terminal}, controls={negative}");

// Exercise the late uppercut branch independently of the shared chain matrix.
var late = new Pair(phases, deaths, 60, 0, true);
late.Play();
late.Wait(.81);
late.Play();
if (late.Actor.Uppercut!.Sample != 0 || late.Actor.Uppercut.Sequence != 2) throw new Exception("Late reentry");
late.Wait(1.2);
if (late.Actor.Exposure.Clip != "idle" || late.UpperHits != 2) throw new Exception("Late handoff");
Console.WriteLine($"PASS separate uppercut at 810 ms: {late.Samples} samples, two contacts, idle");

sealed class Difference(string message) : Exception(message);

sealed class Pair
{
    readonly Old old;
    readonly List<char> reference = [], current = [];
    readonly string context;
    readonly double frame;
    double time;
    public New Actor { get; }
    public int UpperHits { get; private set; }
    public int SlashHits { get; private set; }
    public int Returns { get; private set; }
    public int Actions { get; private set; }
    public int Samples { get; private set; }
    public List<string>? Trace { get; set; }

    public Pair(int[] phases, int[] deaths, int hz, int phase, bool rising)
    {
        context = $"{hz} Hz, idle {phase+1:000}, first={(rising ? "uppercut" : "slash")}";
        frame = 1d / hz;
        old = new Old(phases, deaths, () => reference.Add('D'),
            new Legacy.UppercutClock(() => reference.Add('U'), () => reference.Add('R')));
        Actor = new New(phases, deaths, () => current.Add('D'),
            new Astra.UppercutClock(() => current.Add('U'), () => current.Add('R')));
        if (!rising)
        {
            // Route the real alternator through a completed uppercut. Exclude setup from totals.
            Play();
            Step(72d/69);
            UpperHits = SlashHits = Returns = Actions = Samples = 0;
        }
        Step((phase+.125)/24);
        if (Actor.Exposure != ("idle",phase)) throw new Exception($"Wrong starting phase {context}");
        time = 0;
    }

    public void Play(bool oldFast = false)
    {
        if (!Actor.Dead) Actions++;
        old.Play(oldFast);
        Actor.Play();
        Compare();
    }

    public void Cast(string name) { old.PlayCast(name); Actor.PlayCast(name); Compare(); }
    public void Die() { old.Die(); Actor.Die(); Compare(); }
    public void Revive() { old.Revive(); Actor.Revive(); Compare(); }
    public void HurtReturn() { old.ReturnToIdle(); Actor.ReturnToIdle(); Compare(); }

    public void Step(double elapsed, bool alive = true, bool firstDraw = true)
    {
        bool wasAttacking = Actor.Attacking;
        time += elapsed;
        old.Advance(elapsed, alive, firstDraw);
        Actor.Advance(elapsed, alive, firstDraw);
        Compare();
        if (wasAttacking && !Actor.Attacking) Trace?.Add($"idle {1000*time:F3}");
    }

    public void Wait(double seconds)
    {
        while (seconds > 1e-10)
        {
            double dt = Math.Min(seconds, frame);
            Step(dt);
            seconds -= dt;
        }
    }

    void Compare()
    {
        Samples++;
        var a = old.Uppercut!;
        var b = Actor.Uppercut!;
        if (old.Exposure != Actor.Exposure || old.Dead != Actor.Dead || old.Casting != Actor.Casting ||
            old.Attacking != Actor.Attacking || old.Rising != Actor.Rising || old.EntryIdle != Actor.EntryIdle ||
            old.Pending != Actor.Pending || old.Slash != Actor.Slash || a.Sequence != b.Sequence ||
            a.Sample != b.Sample || a.Pending != b.Pending || a.Attacking != b.Attacking ||
            old.Cast.Active != Actor.Cast.Active || old.Cast.Serial != Actor.Cast.Serial ||
            old.Cast.Name != Actor.Cast.Name || old.Cast.State != Actor.Cast.State ||
            old.Cast.Time != Actor.Cast.Time || old.Cast.BodyTime != Actor.Cast.BodyTime ||
            old.Cast.Cel != Actor.Cast.Cel || reference.Count != current.Count ||
            (reference.Count > 0 && !reference.SequenceEqual(current)))
            throw new Difference($"{context} at {time:R}s, sample {Samples}, " +
                $"old={old.Exposure} {old.Slash} upper={a.Sample:R} cast={old.Cast.State} " +
                $"pending={old.Pending} events={string.Concat(reference)}, " +
                $"new={Actor.Exposure} {Actor.Slash} upper={b.Sample:R} cast={Actor.Cast.State} " +
                $"pending={Actor.Pending} events={string.Concat(current)}");
        foreach (char signal in current)
        {
            if (signal != 'R') Trace?.Add($"{1000*time:F3}");
            if (signal == 'U') UpperHits++;
            else if (signal == 'D') SlashHits++;
            else Returns++;
        }
        current.Clear();
        reference.Clear();
    }
}
