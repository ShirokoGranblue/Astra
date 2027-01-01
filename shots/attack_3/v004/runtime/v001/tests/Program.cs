using System.Text.Json;
using Astra;

int[] phases = JsonSerializer.Deserialize<int[]>(File.ReadAllText(Path.Combine(AppContext.BaseDirectory,"phase_map.json")))!;
int[] deathPhases = JsonSerializer.Deserialize<int[]>(File.ReadAllText(Path.Combine(AppContext.BaseDirectory,"die_map.json")))!;
static void Check(bool value, string why)
{
    if (!value) throw new Exception(why);
}

foreach (string trigger in new[] { "Attack", "heavyAttack" })
    Check(AstraDirector.IsAttackTrigger(trigger), $"ignored attack {trigger}");
foreach (string trigger in new[] { "Hit", "Cast", "Idle", "Death", "Dead", "Revive", "attack", "" })
    Check(!AstraDirector.IsAttackTrigger(trigger), $"unexpected attack {trigger}");

int count = 0;
// v0.1.6 first strike, follow-up and recovery clocks, sampled directly by
// the v004 AnimationPlayer. Fractions must survive low and high frame rates.
foreach (bool fast in new[] { false, true })
for (int i=0; i<96; ++i)
{
    int contacts = 0;
    var actor = new AstraDirector(phases, deathPhases, () => contacts++);
    actor.Advance((i+.25)/24.0);
    Check(actor.Slash == null, "slash leaked into idle");
    actor.Play(fast);
    string clip = phases[i] == 1 ? "attack_3" : $"attack_3_{phases[i]:000}";
    double first = fast ? .0775 : .155;
    double tail = fast ? 192 : 96;
    void VerifyRig(double frame)
    {
        Check(actor.Slash is { } pose && pose.Clip == clip && Math.Abs(pose.Position*96-frame)<1e-6,
            $"wrong rig sample at idle {i}, fast={fast}, expected {frame}");
    }
    VerifyRig(0);
    actor.Advance(first * .5);
    VerifyRig(17.5);
    actor.Advance(first * .5);
    VerifyRig(35);
    Check(contacts == 1, "missed slash impact");
    actor.Advance(34.25 / tail);
    VerifyRig(69.25);
    actor.Advance(23.75 / tail);
    Check(actor.Slash == null && actor.Exposure == ("idle",0), "wrong slash duration");
    actor.Play(fast);
    actor.Advance(first);
    actor.Play(fast);
    for (int k=0; k<10; ++k) actor.Advance((fast ? .0479 : .0958) / 10);
    clip = "attack_3";
    VerifyRig(0);
    actor.Advance(fast ? .044 : .088);
    VerifyRig(35);
    Check(contacts == 3, "wrong chain timing");
    actor.Die();
    Check(actor.Slash == null && actor.Dead, "slash still visible on death");
}
Console.WriteLine("PASS 192 diagonal rig traces: 4 entries, 155/77.5 ms, 96/192 Hz, 88/44 ms follow-up");
for (int i=0; i<96; ++i)
{
    int hits = 0;
    var actor = new AstraDirector(phases, deathPhases, () => hits++);
    actor.Advance(20.0 + (i + .25) / 24.0);
    Check(actor.Exposure == ("idle", i), "idle loop");
    actor.Play();
    Check(actor.Pending == 0, "unexpected follow-up");
    Check(actor.Exposure == ($"in_{phases[i]:000}",0), "wrong phase");
    actor.Advance(AstraDirector.LeadSeconds);
    Check(actor.Exposure == ("attack_3",29) && hits == 1, "wrong contact");
    actor.Advance(58.0/96);
    Check(actor.Exposure == ("idle",0) && !actor.Attacking && hits == 1, "return");
    count++;
}
foreach (int hz in new[]{30,60,120,144})
{
    var todo = new Queue<double>();
    double now = 0, worst = 0;
    int hits = 0;
    var d = new AstraDirector(phases, deathPhases, () =>
    {
        double lag = now - todo.Dequeue();
        Check(lag<=.5 && lag>=.07, "contact timing");
        worst = Math.Max(worst,lag);
        hits++;
    });
    for (int i=0;i<5*hz;i++)
    {
        now = (double)i/hz;
        d.Advance(1.0/hz);
        if (i % (int)Math.Round(.36*hz)==0 && todo.Count+hits < 10)
        {
            todo.Enqueue(now);
            d.Play();
        }
    }
    Check(hits==10 && !d.Attacking && d.Pending==0,"chain failed");
    Console.WriteLine($"PASS {hz}Hz contacts={hits} worst={worst:F4}s");
}
for (int offset=0; offset<760; ++offset)
{
    int n=0;
    var d = new AstraDirector(phases, deathPhases, () => ++n);
    d.Play();
    d.Advance(offset/1000.0);
    d.Play();
    for (int frame=0; frame<30; frame++) d.Advance(1.0/60);
    Check(n==2, $"two plays at {offset}");
    d.Advance(2);
    Check(!d.Attacking && n==2,"stalled");
}
var other = new AstraDirector(phases, deathPhases, () => throw new Exception("cross-actor signal"));
foreach (int hz in new[]{30,60,120,144})
foreach (int strikes in new[]{2,3,4,6,12})
foreach (bool quick in new[]{false,true})
foreach (double interval in new[]{0, .075, .15, .36})
{
    int sent=0, contacts=0, drawn=0;
    bool showing=false;
    var actor = new AstraDirector(phases, deathPhases, () => contacts++);
    for (int f=0; f<7*hz; f++)
    {
        double now = (double)f/hz;
        while (sent<strikes && now>=sent*interval) { actor.Play(quick); sent++; }
        actor.Advance(f==3 ? .55 : 1.0/hz);
        bool cut = actor.Exposure==("attack_3",29);
        if (cut && !showing) drawn++;
        showing = cut;
        Check(contacts==drawn && contacts<=sent, $"hidden contact at {hz}Hz, {strikes}x{interval}, frame {f}");
    }
    Check(contacts==strikes && actor.Pending==0 && !actor.Attacking, "missed follow-up or stuck");
    Check(other.Exposure==("idle",0), "cross-actor queue");
}
foreach (int hz in new[]{30,60,120,144})
{
    var due = new Queue<double>();
    double now = 0;
    int sent = 0;
    var actor = new AstraDirector(phases, deathPhases, () =>
        Check(Math.Abs(now - due.Dequeue()) <= .04, $"fast contact out of sync at {hz}Hz"));
    for (int frame=0; frame<3*hz; frame++) {
        now = (double)frame/hz;
        if (sent<10 && now >= .175*sent) {
            due.Enqueue(now + .075);
            actor.Play(true);
            sent++;
        }
        now += 1.0/hz;
        actor.Advance(1.0/hz);
    }
    Check(due.Count==0 && !actor.Attacking, "fast chain did not finish");
    int idle = actor.Exposure.Index;
    actor.Advance(1);
    Check(actor.Exposure == ("idle",(idle+24)%96), "accelerated idle");
}
int switched = 0;
var changing = new AstraDirector(phases, deathPhases, () => switched++);
changing.Play();
changing.Advance(.2);
changing.Play(true);
for (int i=0; i<6; i++) changing.Advance(1.0/60);
Check(switched==2, "normal to fast");
changing.Play(false);
for (int i=0; i<6; i++) changing.Advance(1.0/60);
Check(switched==2, "fast setting stuck");
for (int i=0; i<6; i++) changing.Advance(1.0/60);
Check(switched==3, "fast to normal");
Console.WriteLine($"PASS phases={count} loops=5 offsets=760 trigger filters / 160 multi-hit cases / stalls / isolated actors / Fast / speed changes");

// Death can be committed at any of the 96 visible idle cels. Each phase replaces
// exactly six slots; every phase must land on common F0006 at t=0.25s.
int[] anchors = [1, 19, 26, 32, 44, 56, 68, 79, 87];
foreach (int anchor in anchors)
    Check(deathPhases[anchor - 1] == anchor, $"shifted death anchor {anchor}");
foreach (int[] bad in new[] { deathPhases[..95], [.. deathPhases, 1], [0, .. deathPhases[1..]], [31, .. deathPhases[1..]] })
{
    try
    {
        _ = new AstraDirector(phases, bad, () => {});
        throw new Exception("accepted a bad death map");
    }
    catch (InvalidDataException) { }
}
for (int i = 0; i < 96; ++i)
{
    int n = 0;
    var actor = new AstraDirector(phases, deathPhases, () => n++);
    actor.Advance(20 + (i + .9) / 24);
    actor.Advance(.8, alive: false);
    Check(actor.Exposure == ("idle", i) && !actor.Dead, "changed cel prior to death");
    actor.Die();
    string entry = deathPhases[i] == 1 ? "die_1" : $"die_in_{deathPhases[i]:000}";
    for (int f = 0; f < 72; ++f)
    {
        actor.Die();
        actor.Play(f % 2 == 0);
        Check(actor.Exposure == (f < 6 ? entry : "die_1", f), $"death {i+1}/{f}");
        Check(actor.Dead && !actor.Attacking && actor.Pending == 0 && n == 0, "death interruption");
        actor.Advance(1.0/31.2, alive: false);
    }
    actor.Advance(100, alive: true);
    Check(actor.Exposure == ("die_1",71) && actor.Dead, "terminal lock lost");
    actor.Revive();
    Check(!actor.Dead && actor.Exposure == ("idle",0), "idle on revival");
    actor.Play();
    actor.Revive();
    actor.Advance(.155);
    Check(actor.Exposure == ("attack_3",29) && n == 1, "did not recover");
    actor.Die();
    Check(actor.Exposure == ("die_1",0), "could not die a second time");
}
Console.WriteLine("PASS idle-to-death: 96 entries x 72 slots / 9 anchors / invalid maps / repeat death / revive / re-death");

foreach (int hz in new[] { 30, 60, 120, 144 })
foreach (int anchor in anchors)
{
    var actor = new AstraDirector(phases, deathPhases, () => throw new Exception("phantom contact"));
    actor.Advance((anchor - .5)/24);
    actor.Die();
    int previous = -1;
    for (int f = 0; f <= 5 * hz; f++)
    {
        int index = actor.Exposure.Index;
        int expected = Math.Min(f, f*156/(5*hz));
        Check(index == Math.Min(71, expected), $"death clock {hz} Hz, frame {f}");
        Check(index - previous is 0 or 1, "skipped or reversed");
        actor.Advance(1.0 / hz, alive: false);
        previous = index;
    }
}
foreach (bool fast in new[] { false, true })
for (int offset = 0; offset < 760; offset++)
{
    int contacts = 0;
    var actor = new AstraDirector(phases, deathPhases, () => contacts++);
    actor.Advance(31.25/24);
    actor.Play(fast);
    actor.Advance(offset / 1000.0);
    actor.Play();
    actor.Play(true);
    actor.Play();
    Check(actor.Attacking && actor.Pending >= 2, "test setup missing pending attacks");
    int before = contacts;
    var visible = actor.Exposure;
    actor.Advance(.75, alive: false);
    Check(actor.Exposure == visible && contacts == before, "contact continued when HP was zero");
    actor.Die();
    Check(!actor.Attacking && actor.Pending == 0 && actor.Exposure == ("die_1",0), "did not preempt");
    actor.Advance(1.0 / 31.2, alive: false);
    Check(actor.Exposure == ("die_1",1), "fast affected death speed");
    actor.Play(true);
    for (int f = 2; f <= 6; f++)
    {
        actor.Advance(.14, alive: false);
        Check(actor.Exposure == ("die_1",f), "cold frame skipped an entry cel");
    }
    actor.Advance(5, alive: false);
    Check(actor.Exposure == ("die_1",7), "long pause skipped recoil");
    for (int f=8; f<=71; ++f) actor.Advance(1.0/31.2, alive:false);
    Check(actor.Exposure == ("die_1",71) && actor.Pending == 0 && contacts == before, "skipped end");
    actor.Revive();
    actor.Play();
    actor.Advance(.1);
    Check(contacts == before, "burst speed leaked on revival");
    actor.Advance(3);
    Check(contacts == before+1 && !actor.Attacking && actor.Pending == 0, "queue leaked on revival");
    Check(other.Exposure == ("idle",0), "death altered another actor");
}
Console.WriteLine("PASS death: 9 phases x 4 refresh rates / 1520 attack interruptions / queued attacks / stale triggers / long stalls / isolation");

int preventedHits = 0;
var prevented = new AstraDirector(phases, deathPhases, () => ++preventedHits);
prevented.Play();
prevented.Advance(.125);
prevented.Advance(.6, alive: false);
prevented.Advance(.03, alive: true);
Check(!prevented.Dead && preventedHits == 1, "death prevention did not release the hold");
AstraDirector? interrupted = null;
interrupted = new AstraDirector(phases, deathPhases, () => interrupted!.Die());
interrupted.Play();
interrupted.Advance(.5);
Check(interrupted.Exposure == ("die_1",0), "reentrant death carried over attack elapsed time");
foreach (double delta in new[] { double.NaN, double.PositiveInfinity, -1, 0 })
    interrupted.Advance(delta);
Check(interrupted.Exposure == ("die_1",0), "invalid delta advanced the death clock");
interrupted.Advance(.2);
interrupted.Revive();
Check(interrupted.Exposure == ("idle",0) && !interrupted.Dead, "early revival rejected");
Console.WriteLine("PASS prevented death / contact callback / invalid delta / early revival");

// Reproduce the 141 ms lethal impact observed between two viewport captures.
var viewport = new AstraDirector(phases, deathPhases, () => throw new Exception("Unexpected hit"));
viewport.Advance(31.25/24);
viewport.Die();
for (int i = 0; i < 6; i++)
{
    viewport.Advance(.141, false, false);
    Check(viewport.Exposure == ("die_in_032", i), "entry advanced without rendering");
    viewport.Advance(.141, false, true);
    Check(viewport.Exposure.Index == i + 1, "entry skipped over a delayed draw");
}
viewport.Advance(.5, false, true);
Check(viewport.Exposure == ("die_1",7), "stalled frame skipped recoil");
for (int f=8; f<=71; ++f) {
    viewport.Advance(f == 44 ? .109 : f == 47 ? .093 : 1.0/31.2, false, true);
    Check(viewport.Exposure == ("die_1",f), "long render skipped a settling cel");
}
viewport.Revive();
viewport.Die();
viewport.Advance(.141, false, false);
Check(viewport.Exposure == ("die_1",0), "new death inherited the previous draw counter");
Console.WriteLine("PASS viewport: cold first draw / 141ms stall / six entries / revive");
foreach (bool fast in new[] {false,true})
{
    var visual = new AstraDirector(phases,deathPhases,() => {});
    visual.Play(fast);
    visual.Die();
    for (int ms = 0; ms <= 3500; ms++) {
        Check(visual.Exposure == ("die_1", Math.Min(71, ms*39/1250)), $"1.3x rate {fast}, {ms} ms");
        visual.Advance(.001, alive: false);
    }
}
Console.WriteLine("PASS die_1 1.30x Normal and Fast / 31.2 fps / 72 exposures / terminal lock");

foreach (var phase in Enumerable.Range(0,96))
{
    var state = new AstraDirector(phases, deathPhases, () => {});
    state.Advance(phase/24.0);
    state.ReturnToIdle();
    Check(state.Exposure == ("idle",1), "hurt endpoint must skip i001");
    state.Advance(1.0/24);
    Check(state.Exposure == ("idle",2), "breathing after hurt");
    state.Play();
    bool blocked = false;
    try { state.ReturnToIdle(); } catch (InvalidOperationException) { blocked = true; }
    Check(blocked && state.Attacking, "hurt must not cancel attack");
    state.Die();
    blocked = false;
    try { state.ReturnToIdle(); } catch (InvalidOperationException) { blocked = true; }
    Check(blocked && state.Dead, "hurt must not cancel death");
}
Console.WriteLine("PASS hurt_1: all 96 idle phases / attack and terminal priority");

// Fast trial 01 stalled for 42.783 ms with 0054 on screen.
foreach (int due in new[] { 56, 57, 58, 71, 110 })
{
    int endpoint = AstraDirector.HurtExposure(due, 54);
    Check(endpoint == 55, "dropped the hurt endpoint");
    Check(AstraDirector.HurtExposure(due, endpoint) >= 56, "held the endpoint twice");
}
foreach (int fps in new[] { 30, 36, 60, 120, 144 })
{
    int prev = 7, steps = 0;
    for (; steps <= fps * 2; steps++)
    {
        int due = 7 + 36 * steps / fps;
        int shown = AstraDirector.HurtExposure(due, prev);
        if (shown > 55) break;
        Check(shown == due || (shown == 55 && due > 55), "unexpected change in hurt speed");
        prev = shown;
    }
    Check(prev == 55 && steps == (49 * fps + 35) / 36, "incorrect handoff timing");
}
Console.WriteLine("PASS hurt_1: 0054 -> 0055 -> idle 002 on stall / 36 Hz at 30, 36, 60, 120, 144 fps");

TestUppercut();

static void TestUppercut()
{
    static void Verify(bool ok) { if (!ok) throw new Exception("Uppercut timing failed"); }
    int hits=0, returns=0;
    foreach (bool fast in new[]{false,true})
    {
        double gap=fast ? .175 : .375;
        double entry=fast ? 9 : 0;
        const double rate=69;
        Verify(UppercutClock.AttackRate == 1.15 && UppercutClock.SourceHz == 60);
        for(int i=0;i<96;i++)
        {
            var d=new UppercutClock(()=>hits++,()=>returns++);
            d.Advance(4+i/24d);
            Verify(Math.Abs(d.Sample-i)<1e-6);
            d.Play(fast);
            Verify(d.Sample==entry);
            d.Advance((13.999-entry)/rate);
            int before=hits;
            d.Advance(.001/rate);
            Verify(hits==before+1 && Math.Abs(d.Sample-14)<1e-6);
            d.Advance(58/rate+.125);
            Verify(!d.Attacking && Math.Abs(d.Sample-3)<1e-6);
        }
        // Replay native intervals for a single multi-hit attack and for two cards.
        foreach(double spacing in new[]{.175,.19,.32,.38,.7})
        {
            var d=new UppercutClock(()=>{},()=>{});
            d.Play(fast);
            for(int i=0;i<(int)(spacing*1000);i++) d.Advance(.001);
            d.Play(fast);
            int ms=0;
            for(;ms<300;ms++)
            {
                d.Advance(.001);
                if (d.Sequence==2 && d.Sample==14) break;
            }
            Verify(ms<250 && (!fast || Math.Abs(ms+1-75)<=30));
            d.Advance(.01);
            double next=d.Sample; d.Advance(.1);
            Verify(Math.Abs(d.Sample-next-rate*.1)<1e-6);
        }
        foreach(var hz in new[]{30,60,69,120,144})
        foreach(double spacing in new[]{.0,.14,.18,.32,.38,.65,1.15,gap})
        {
            var d=new UppercutClock(()=>hits++,()=>returns++);
            int start=hits,shown=0,played=0;
            for(int i=0;i<20*hz;i++)
            {
                while(played<10 && i/(double)hz>=played*spacing)
                {
                    d.Play(fast);
                    played++;
                }
                d.Advance(1d/hz);
                if(d.Attacking && d.Sample==14)shown++;
            }
            Verify(!d.Attacking && d.Pending==0 && hits-start==10 && shown==10);
        }
    }
    Console.WriteLine($"PASS common 69 Hz clock, normal and fast request intervals, 192 idle entries, 80 bursts, contacts={hits} returns={returns}");
}

foreach (bool fast in new[] { false, true })
foreach (int hz in new[] {30, 60, 120, 144})
for (int idle=0; idle<96; idle++)
{
    int up=0, down=0;
    var clock=new UppercutClock(()=>up++, ()=>{});
    var actor=new AstraDirector(phases,deathPhases,()=>down++,clock);
    actor.Advance((idle+.125)/24);
    actor.Play(fast);
    Check(actor.EntryIdle==idle && actor.Rising && actor.Exposure==("attack_2", fast?9:0), "intro");
    actor.Play(fast);
    Check(actor.Pending==1, "same chain");
    for(int f=0;f<hz*2;f++) actor.Advance(1d/hz);
    Check(!actor.Attacking && actor.Exposure.Clip=="idle" && up==2 && down==0, "upper return");
    actor.Play(fast);
    Check(!actor.Rising && actor.Attacking, "missing slash");
    for(int f=0;f<hz;f++) actor.Advance(1d/hz);
    Check(!actor.Attacking && up==2 && down==1, "slash return");
    actor.Play(fast);
    actor.Play(!fast);
    actor.Advance(.035);
    actor.Die();
    Check(actor.Pending==0 && !actor.Attacking && actor.Exposure==("die_1",0), "death during uppercut");
    for(int f=0;f<hz*4;f++) actor.Advance(1d/hz,false);
    Check(actor.Exposure==("die_1",71) && up==2 && down==1, "terminal lock");
    actor.Revive();
    actor.ReturnToIdle();
    Check(actor.Exposure==("idle",1), "revive and hurt return");
}
Console.WriteLine("PASS 768 combined sequences: both modes, 96 starts, 4 rates, interruption, revival");

CastChecks.Run(phases, deathPhases);
