namespace Astra;

internal sealed partial class AstraMount
{
    private int lastSwing;

    private void DrawUppercut(UppercutClock clock)
    {
        double target = clock.Sample / UppercutClock.SourceHz;
        if (clock.Sequence != lastSwing)
        {
            bool fromIdle = rigPlayer.CurrentAnimation == "idle";
            if (!fromIdle) rigPlayer.Stop(true);
            double blend = fromIdle ? (target > 0 ? .030 : .066) : 0;
            rigPlayer.Play("attack_2", blend);
            previous = target;
            lastSwing = clock.Sequence;
            AstraEvents.Trace($"start attack_2 id={lastSwing} from={clock.Sample:F2} rate={UppercutClock.AttackRate:F2}");
        }
        SampleAttack(target);
    }
}
