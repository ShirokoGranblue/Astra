using Astra;

internal static class CastChecks
{
    private const double Close=.3, Grip=.55, Fall=.8625, End=117.8/96;
    const double Epsilon=1e-8;
    static void Require(bool ok,string why) { if (!ok) throw new InvalidOperationException(why); }

    static void ReviewTiming()
    {
        var actor = new CastClock();
        actor.Request("PowerUp");
        for (int i=0; i<=233; ++i)
        {
            if (i>0) actor.Advance(1.0/96);
            if (i==48 || i==115) actor.Request("BattleTrance");
            if (i==233) { Require(!actor.Active, "expected idle on tick 233"); break; }
            int serial=i<48 ? 1 : i<115 ? 2 : 3;
            string state=i<29 ? "raise" : i<53 ? "close" : i<198 ? "hold" : "lower";
            Require(actor.Active && actor.Serial==serial && actor.State==state, $"clean tick {i} {actor.State}");
            if (state=="hold") Require(actor.Cel is >=53 and <=82, $"open or lower exposure at {i}");
        }
    }

    // Source cels 53..82 all use closed eyes and a completed fist in v009.
    static void Pose(CastClock c)
    {
        if (c.BodyTime != c.Time || !double.IsFinite(c.Time) || c.Time<0 || c.Time>=End)
            throw new Exception($"out of range {c.State} {c.Time}");
        bool ok=c.State switch {
            "idle" => !c.Active && c.Serial==0 && c.Time==0,
            "raise" => c.Cel is >=0 and <29,
            "close" => c.Cel is >=29 and <53,
            "hold" => c.Cel is >=53 and <83,
            "lower" or "drain" => c.Cel is >=83 and <=117,
            _ => false
        };
        if (!ok) throw new Exception($"unexpected exposure {c.State} {c.Time:F9} {c.Cel}");
    }

    static void Send(CastClock c, string name)
    {
        var prior=(c.State,c.Time,c.Cel,c.Serial);
        c.Request(name);
        Pose(c);
        if (prior.State is "raise" or "close" or "hold")
        {
            Require(c.State==prior.State && c.Time==prior.Time && c.Cel==prior.Cel,
                    "recast altered the current pose");
            Require(c.Name==name && c.Serial==prior.Serial+1, "request was not acknowledged immediately");
        }
        else if (prior.State=="idle")
            Require(c.State=="raise" && c.Time==0 && c.Name==name, "idle did not start from the first pose");
        else
            Require(c.State=="drain" && c.Time==prior.Time && c.Serial==prior.Serial,
                    "late request jumped up while lowering");
    }

    // One shared raise and only one descent for the whole burst. Check the deadline
    // against wall time after the most recent command, independent of pose remapping.
    static void Sequence(int hz, int count, double interval, int stalled=-1, double stall=0)
    {
        var actor=new CastClock();
        int issued=0, step=0;
        bool held=false, lowered=false;
        double t=0, last=0;
        while (t<(count-1)*interval+End+1)
        {
            while (issued<count && t+Epsilon>=issued*interval)
            {
                Send(actor,issued%2==0 ? "PowerUp" : "BattleTrance");
                ++issued;
                last=t;
            }
            Pose(actor);
            double age=t-last;
            string expected=age+Epsilon>=End ? "idle" : age+Epsilon>=Fall ? "lower"
                : t+Epsilon>=Grip ? "hold" : t+Epsilon>=Close ? "close" : "raise";
            if (actor.State!=expected)
                throw new Exception($"{hz}Hz count={count} gap={interval:F6} t={t:F8} expected {expected} got {actor.State}");
            if (!actor.Active) break;
            if (actor.Serial!=issued) throw new Exception("recast was queued");
            if (actor.State is "raise" or "close" && Math.Abs(actor.Time-t)>Epsilon)
                throw new Exception("repeat changed first gesture speed");
            if (actor.State=="hold") held=true;
            if (actor.State=="lower")
            {
                if (issued!=count || !held || Math.Abs(actor.Time-age)>Epsilon)
                    throw new Exception("early or retimed descent");
                lowered=true;
            }
            if (count==1 && Math.Abs(actor.Time-t)>Epsilon) throw new Exception("solo clock changed");
            double dt=step++==stalled ? stall : 1.0/hz;
            if (issued<count) dt=Math.Min(dt,issued*interval-t);
            actor.Advance(dt);
            t+=dt;
        }
        Require(!actor.Active && held && lowered && issued==count, "lost hold, final descent or idle");
    }

    static double Late(int hz, double at)
    {
        var c=new CastClock();
        Send(c,"PowerUp");
        double t=0;
        while (t+Epsilon<at)
        {
            double dt=Math.Min(1.0/hz, at-t);
            c.Advance(dt);
            t+=dt;
        }
        Require(c.State=="lower", $"wrong phase at {at:F9}");
        Send(c,"BattleTrance");
        for (int i=0; i<hz && c.State=="drain"; ++i)
        {
            double old=c.Time;
            c.Advance(1.0/hz);
            t+=1.0/hz;
            if (c.State=="drain") Require(c.Time>old, "drain reversed");
        }
        Require(c.Serial==2 && c.Name=="BattleTrance" && c.State=="raise" && c.Time==0, "lost late request");
        Require(t-at<=Math.Min(.135, End-at)+1.0/hz+Epsilon, "drain did not shorten remaining window");
        for (int i=0; i<2*hz; ++i) c.Advance(1.0/hz);
        Require(!c.Active,"late action did not settle");
        return t-at;
    }

    static void Replay(int hz,(int ms,string name)[] inputs)
    {
        var c=new CastClock();
        int id=0, drains=0, extends=0, starts=0;
        double t=0, latest=0;
        string? waiting=null;
        double deadline=0;
        for (int n=0; n<inputs.Length; ++n)
        {
            var (ms,name)=inputs[n];
            double target=(ms-inputs[0].ms)/1000.0;
            while (t+Epsilon<target)
            {
                double dt=Math.Min(1.0/hz, target-t);
                t+=dt;
                c.Advance(dt);
                Pose(c);
                if (waiting!=null && c.State!="drain")
                {
                    Require(c.Serial==++id && c.Name==waiting && c.State=="raise" && t<=deadline, "late replay");
                    latest=t;
                    waiting=null;
                }
                if (c.State=="lower" && t-latest+Epsilon<Fall) throw new Exception("premature descent in replay");
            }
            string before=c.State;
            Send(c,name);
            if (c.State=="drain")
            {
                waiting=name;
                deadline=t+.135+1.0/hz+Epsilon;
                ++drains;
            }
            else
            {
                latest=t;
                Require(c.Serial==++id,"manual replay serial");
                if (before=="idle") ++starts; else ++extends;
            }
        }
        for (int i=0; i<2*hz; ++i) c.Advance(1.0/hz);
        Require(!c.Active && id==inputs.Length && waiting==null, "manual inputs not consumed");
        Require(starts==9 && extends==7 && drains==10, $"changed manual timing at {hz} Hz");
    }

    static void Combat(int hz,int[] phases,int[] deaths)
    {
        double dt=1d/hz;
        int up=0, down=0;
        AstraDirector NewActor() =>
            new(phases, deaths, () => down++, new UppercutClock(() => up++, () => {}));

        for (int i=0;i<96;i++)
        {
            var solo=NewActor();
            solo.Advance((i+.125)/24);
            solo.PlayCast("PowerUp");
            Require(solo.Casting && solo.Exposure==("cast_1",0), $"entry from idle {i}");
            for (int n=0;n<2*hz && solo.Casting;n++)
            {
                Require(!solo.Attacking && solo.Exposure==("cast_1",solo.Cast.Cel), "exposure ownership");
                solo.Advance(dt);
            }
            Require(!solo.Casting && solo.Exposure==("idle",0), "cast end must join idle 001");
            solo.Advance(2d/96);
            Require(solo.Exposure==("idle",0), "shortened idle 001");
            solo.Advance(1d/96);
            Require(solo.Exposure==("idle",1), "repeated idle 001");
        }
        Require(up==0 && down==0,"cast counted as an attack");

        foreach (double gap in new[]{.175,.375})
        {
            // A cast requested between strikes waits for the entire chain.
            var actor=NewActor();
            up=down=0;
            actor.Play();
            actor.PlayCast("PowerUp");
            actor.Advance(gap);
            actor.Play();
            actor.PlayCast("BattleTrance");
            for (int i=0;i<4*hz && actor.Attacking;i++)
            {
                Require(actor.Rising && !actor.Casting, "cast displaced a queued uppercut");
                actor.Advance(dt);
            }
            Require(up==2 && down==0 && actor.Casting && actor.Cast.Name=="BattleTrance", "deferred cast");
            actor.Advance(.62);
            Require(actor.Cast.State=="hold", "deferred cast missed its fist");
            actor.Play();
            Require(!actor.Casting && actor.Attacking && !actor.Rising, "cast consumed slash turn");
            actor.PlayCast("PowerUp");
            for (int i=0;i<2*hz && actor.Attacking;i++) actor.Advance(dt);
            Require(up==2 && down==1 && actor.Casting, "slash lost its queued cast");
            for (int i=0;i<2*hz;i++) actor.Advance(dt);
            Require(!actor.Casting && actor.Exposure.Clip=="idle", "more than one deferred cast");
            actor.Play();
            Require(actor.Rising, "cast reset attack alternation");
            actor.PlayCast("BattleTrance");
            actor.Die();
            actor.Revive();
            actor.Advance(dt);
            Require(!actor.Attacking && !actor.Casting && actor.Exposure.Clip=="idle", "queued cast survived death");

            foreach (string phase in new[]{"raise","close","hold","lower","drain"})
            foreach (bool die in new[]{false,true})
            {
                var target=NewActor();
                target.PlayCast("PowerUp");
                if (phase!="raise") target.Advance(.4);
                if (phase is "hold" or "lower" or "drain") target.Advance(.2);
                if (phase is "lower" or "drain") target.Advance(.3);
                if (phase=="drain") target.PlayCast("BattleTrance");
                Require(target.Cast.State==phase, $"incorrect setup {phase}");
                var before=target.Exposure;
                bool blocked=false;
                try { target.ReturnToIdle(); } catch (InvalidOperationException) { blocked=true; }
                Require(blocked && target.Exposure==before, "hurt handoff preempted a live cast");
                target.Advance(.75,alive:false);
                Require(target.Casting && target.Exposure==before, "zero HP did not pause cast");
                if (die)
                {
                    target.Die();
                    target.PlayCast("PowerUp");
                    Require(target.Dead && target.Exposure.Clip.StartsWith("die_"), "cast overrode death");
                    for (int i=0;i<4*hz;i++) target.Advance(dt,alive:false);
                    Require(target.Exposure==("die_1",71), "cast displaced terminal pose");
                    target.Revive();
                }
                else
                {
                    target.Play();
                    Require(target.Rising, "attack cannot preempt cast");
                }
                Require(!target.Casting && !target.Cast.Active, "cast remained active after interruption");
                Pose(target.Cast);
                Require(target.Cast.Name=="", "interrupted cast kept last request");
                for (int i=0;i<2*hz;i++)
                {
                    target.Advance(dt);
                    Require(!target.Casting, "pending cast leaked after interruption");
                }
                target.PlayCast("BattleTrance");
                Require(target.Casting && target.Exposure==("cast_1",0), "fresh cast after interruption");
                for (int i=0;i<2*hz;i++) target.Advance(dt);
                Require(!target.Casting && target.Exposure.Clip=="idle", "interrupted cast replayed after restart");
            }
        }
        // While finishing a late descent, newer cards replace the pending lift.
        var late=NewActor();
        late.PlayCast("PowerUp");
        late.Advance(.6);
        late.Advance(.3);
        late.PlayCast("BattleTrance");
        late.Advance(dt);
        late.PlayCast("PowerUp");
        for (int n=0;n<hz && late.Cast.State=="drain";n++) late.Advance(dt);
        Require(late.Cast.State=="raise" && late.Cast.Serial==2 && late.Cast.Name=="PowerUp", "stale deferred lift");
        for (int i=0;i<2*hz;i++) late.Advance(dt);
        Require(!late.Casting && late.Exposure.Clip=="idle", "multiple lifts after a late burst");
    }

    internal static void Run(int[] phases, int[] deathPhases)
    {
        ReviewTiming();
        Require(Math.Abs(CastClock.Grip-Grip)+Math.Abs(CastClock.Fall-Fall)+Math.Abs(CastClock.End-End)<Epsilon && Close<Grip, "clock constants");
        int[] rates=[30,60,96,120,144,192];
        var manual=File.ReadLines(Path.Combine(AppContext.BaseDirectory,"manual.csv")).Skip(1).Select(line=>line.Split(','))
            .Select(cols=>(int.Parse(cols[0]),cols[1])).ToArray();
        Require(manual.Length==26, "missing inputs");
        int renewed=0, late=0, chains=0, stalls=0, edges=0;
        double slowest=0;
        foreach (int hz in rates)
        {
            Sequence(hz,1,0);
            for (int ms=0; ms<End*1000; ++ms)
            {
                double gap=ms/1000.0;
                if (gap<Fall) { Sequence(hz,2,gap); ++renewed; }
                else { slowest=Math.Max(slowest,Late(hz,gap)); ++late; }
            }
            foreach (double boundary in new[] {Close, Grip, Fall})
            foreach (double offset in new[] {-.00001,0,.00001})
            {
                if (boundary+offset<Fall) Sequence(hz,2,boundary+offset);
                else Late(hz,boundary+offset);
                ++edges;
            }
            foreach (int count in new[] {3,4,6,12})
            foreach (double gap in new[] {0,.075,.15,.36,.503,.576,.592,.70,.80,.858,.862})
            {
                Sequence(hz,count,gap);
                ++chains;
            }
            foreach (double stall in new[] {.095438,.157758,.30,.55})
            foreach (int frame in new[] {0,(int)(.28*hz),(int)(.51*hz),(int)(.63*hz),(int)(1.35*hz)})
            {
                Sequence(hz,6,.70,frame,stall);
                ++stalls;
            }
            Replay(hz,manual);
            Combat(hz, phases, deathPhases);
        }

        var isolated=new CastClock();
        var other=new CastClock();
        Send(isolated,"PowerUp");
        isolated.Advance(.6);
        Send(isolated,"BattleTrance");
        foreach (double dt in new[] {0,-1.0,double.NaN,double.PositiveInfinity,double.NegativeInfinity})
            isolated.Advance(dt);
        Require(isolated.Active && isolated.Serial==2 && isolated.Time==.6 && !other.Active, "instance or invalid step");
        Send(other,"BattleTrance");
        other.Advance(1.4);
        Require(other.State=="hold" && isolated.Time==.6, "stall skipped fist");
        other.Advance(.04);
        Require(other.State=="lower","did not lower after stall");
        other.Advance(1);
        Require(!other.Active && isolated.Active, "instances leaked state");
        Console.WriteLine($"PASS cast_1 {rates.Length} refresh rates: {renewed} renewals, {late} during descent, {edges} edges, {chains} bursts, {stalls} stalls");
        Console.WriteLine($"PASS 26 manual inputs at each rate, max late restart {slowest*1000:F2} ms / 145 ticks held in the review shot");
        Console.WriteLine("PASS cast_1 combat handoffs / 576 idle entries / both attacks / 175 and 375 ms gaps / hurt guards / death and revival");
    }
}
