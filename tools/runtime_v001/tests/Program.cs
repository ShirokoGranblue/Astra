using System.Text.Json;
using Astra;

int[] phases = JsonSerializer.Deserialize<int[]>(File.ReadAllText(args.Single()))!;
static void Check(bool value, string why)
{
    if (!value) throw new Exception(why);
}

int count = 0;
for (int i=0; i<96; ++i)
{
    int hits = 0;
    var actor = new AstraDirector(phases, () => hits++);
    actor.Advance(20.0 + (i + .25) / 24.0);
    Check(actor.Exposure == ("idle", i), "idle loop");
    object play = new();
    Check(actor.Play(play) && !actor.Play(play) && !actor.Pending, "same play");
    Check(actor.Exposure == ($"in_{phases[i]:000}",0), "wrong phase");
    actor.Advance(AstraDirector.LeadSeconds);
    Check(actor.Exposure == ("attack_3",29) && hits == 1, "wrong contact");
    actor.Advance(58.0/96);
    Check(actor.Exposure == ("idle",0) && !actor.Attacking && hits == 1, "return");
    Check(!actor.Play(play), "late duplicate");
    count++;
}
foreach (int hz in new[]{30,60,120,144})
{
    var todo = new Queue<double>();
    double now = 0, worst = 0;
    int hits = 0;
    var d = new AstraDirector(phases, () =>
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
            Check(d.Play(new object()),"card rejected");
        }
    }
    Check(hits==10 && !d.Attacking && !d.Pending,"chain failed");
    Console.WriteLine($"PASS {hz}Hz contacts={hits} worst={worst:F4}s");
}
for (int offset=0; offset<760; ++offset)
{
    int n=0;
    var d = new AstraDirector(phases, () => ++n);
    d.Play(new object());
    d.Advance(offset/1000.0);
    d.Play(new object());
    d.Advance(.5);
    Check(n==2, $"two plays at {offset}");
    d.Advance(2);
    Check(!d.Attacking && n==2,"stalled");
}
var other = new AstraDirector(phases, () => throw new Exception("cross-actor signal"));
int clustered = 0;
var fast = new AstraDirector(phases, () => clustered++);
for(int i=0; i<6; ++i) fast.Play(new object());
fast.Advance(.499);
Check(clustered==2 && !fast.Pending && other.Exposure==("idle",0), "bounded pending");
Console.WriteLine($"PASS phases={count} loops=5 offsets=760 duplicate suppression / overflow / isolated actors");
