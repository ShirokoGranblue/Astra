using Godot;
using MegaCrit.Sts2.Core.Combat;
using MegaCrit.Sts2.Core.Commands;
using MegaCrit.Sts2.Core.Entities.Cards;
using MegaCrit.Sts2.Core.Entities.Players;
using MegaCrit.Sts2.Core.Map;
using MegaCrit.Sts2.Core.Modding;
using MegaCrit.Sts2.Core.Models;
using MegaCrit.Sts2.Core.Models.Cards;
using MegaCrit.Sts2.Core.Models.Characters;
using MegaCrit.Sts2.Core.Nodes;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using MegaCrit.Sts2.Core.Rooms;
using MegaCrit.Sts2.Core.Runs;
using MegaCrit.Sts2.Core.Saves;
using MegaCrit.Sts2.Core.Settings;
using MegaCrit.Sts2.Core.Unlocks;

namespace AstraTrialDriver;

[ModInitializer(nameof(Init))]
public static class Driver {
    static bool _started;
    static bool Allowed() => OS.GetUserDataDir().Replace('\\','/').EndsWith("/AstraCastRelease016",StringComparison.Ordinal)
        && OS.GetUserDataDir().Replace('\\','/').Contains("/cast_1/v001/runtime/s02_v011/host/runs/",StringComparison.Ordinal)
        && OS.GetCmdlineArgs().Contains("--astra-trial") && OS.GetCmdlineArgs().Contains("--force-steam=off");
    public static void Init() {
        if(!Allowed() || _started) return;
        _started = true;
        var root=((SceneTree)Engine.GetMainLoop()).Root;
        root.Unfocusable=true;
        root.Unresizable=true;
        root.Position=new Vector2I(-3600,-2400);
        Log("init");
        Callable.From(() => { _ = Run(); }).CallDeferred();
    }
    static void Log(string msg) => GD.Print($"ASTRA_DRIVER {Time.GetTicksMsec()} {msg}");
    static async Task Wait(double sec) {
        var tree = (SceneTree)Engine.GetMainLoop();
        await tree.ToSignal(tree.CreateTimer(sec), SceneTreeTimer.SignalName.Timeout);
    }
    static async Task Until(Func<bool> condition,string state,int max=400) {
        for(int i=0;i<max;i++) {
            if(condition())return;
            if(i%50==0)Log($"waiting {state}");
            await Wait(.1);
        }
        throw new TimeoutException(state);
    }
    static async Task Run() {
        var cleanup = new List<Action>();
        void Watch(MegaCrit.Sts2.Core.Entities.Creatures.Creature who,string role) {
            void Hp(int a,int b) => Log($"{role} hp={a}->{b}");
            void Block(int a,int b) => Log($"{role} block={a}->{b}");
            void Died(MegaCrit.Sts2.Core.Entities.Creatures.Creature _) => Log(role+" died");
            who.CurrentHpChanged += Hp;
            who.BlockChanged += Block;
            who.Died += Died;
            cleanup.Add(()=>{who.CurrentHpChanged -= Hp; who.BlockChanged -= Block; who.Died -= Died;});
        }
        try {
            await Until(() => NGame.Instance?.RootSceneContainer != null && NGame.Instance.MainMenu?.IsNodeReady()==true, "menu",800);
            Log("menu ready");
            var window=((SceneTree)Engine.GetMainLoop()).Root;
            window.Mode=Window.ModeEnum.Windowed;
            window.Size=new Vector2I(1280,720);
            window.Position=new Vector2I(-3600,-2400);
            await Wait(2.5);
            if(!Allowed() || NGame.Instance?.MainMenu==null || NRun.Instance!=null) {Log("aborted preflight"); return;}
            // The direct test room has no tutorial overlay host.
            SaveManager.Instance.SetFtuesEnabled(false);
            var player = Player.CreateForNewRun<Ironclad>(UnlockState.none,1UL);
            Log("new singleplayer run shouldSave=false");
            var state = await NGame.Instance.StartNewSingleplayerRun(player,false,ActModel.GetDefaultList(),Array.Empty<ModifierModel>(),"ASTRATEST",GameMode.Standard,false,0,null);
            Log($"started room={state.CurrentRoom?.GetType().Name}");
            await Wait(.7);
            if(!Allowed())return;
            if(NCombatRoom.Instance == null) {
                Log("enter monster");
                await RunManager.Instance.EnterRoomDebug(RoomType.Monster, MapPointType.Monster, null, false);
            }
            Log("room entered");
            var manager = CombatManager.Instance;
            // Match the game's fast-mode checkbox only in this disposable trial profile.
            var fast = OS.GetCmdlineArgs().Contains("--astra-fast");
            var normal = OS.GetCmdlineArgs().Contains("--astra-normal");
            if (fast && normal) throw new InvalidOperationException("Conflicting speed flags");
            if (fast || normal) SaveManager.Instance.PrefsSave.FastMode = fast ? FastModeType.Fast : FastModeType.Normal;
            Log($"room speed={SaveManager.Instance.PrefsSave.FastMode}");
            await Until(()=>manager.IsInProgress && !manager.IsStarting && !manager.PlayerActionsDisabled &&
                manager.IsPartOfPlayerTurn(player) && player.PlayerCombatState?.Hand.Cards.Count>=5 &&
                player.Creature.CombatState?.HittableEnemies.Count>0,"actionable turn");
            var combat=player.Creature.CombatState!;
            var pc=player.PlayerCombatState!;
            var enemy=combat.HittableEnemies.First();
            Watch(player.Creature,"ironclad");
            Watch(enemy,"enemy");
            var buff=combat.CreateCard<Inflame>(player);
            var draw=combat.CreateCard<BattleTrance>(player);
            Log("dealt "+string.Join(",",pc.Hand.Cards.Select(c=>c.GetType().Name)));
            var block=pc.Hand.Cards.OfType<DefendIronclad>().FirstOrDefault() ?? combat.CreateCard<DefendIronclad>(player);
            var strike=pc.Hand.Cards.OfType<StrikeIronclad>().FirstOrDefault() ?? combat.CreateCard<StrikeIronclad>(player);
            if(!pc.Hand.Cards.Contains(block))await CardPileCmd.AddGeneratedCardToCombat(block,PileType.Hand,player);
            if(!pc.Hand.Cards.Contains(strike))await CardPileCmd.AddGeneratedCardToCombat(strike,PileType.Hand,player);
            await CardPileCmd.AddGeneratedCardToCombat(buff,PileType.Hand,player);
            await CardPileCmd.AddGeneratedCardToCombat(draw,PileType.Hand,player);
            bool mixed=OS.GetCmdlineArgs().Contains("--astra-mixed");
            var more=combat.CreateCard<BattleTrance>(player);
            var follow=pc.Hand.Cards.OfType<StrikeIronclad>().First(x=>x!=strike);
            if (mixed) await CardPileCmd.AddGeneratedCardToCombat(more,PileType.Hand,player);
            var extra=combat.CreateCard<Inflame>(player);
            if (fast && !mixed) await CardPileCmd.AddGeneratedCardToCombat(extra,PileType.Hand,player);
            await Wait(1.45);
            if (OS.GetCmdlineArgs().Contains("--astra-turn-film")) {
                var recorder=new Recorder();
                cleanup.Add(recorder.Dispose);
            }
            await Wait(.72);
            var sequence=mixed ? new CardModel[]{strike,draw,follow,buff,more}
                : fast ? new CardModel[]{buff,extra,draw,strike} : new CardModel[]{buff,draw,block,strike};
            foreach(var c in sequence){
                if(!Allowed() || !manager.IsInProgress || manager.IsOverOrEnding)throw new Exception("lost trial");
                var target=c is StrikeIronclad?enemy:null;
                if(!pc.Hand.Cards.Contains(c) || !c.CanPlayTargeting(target))throw new Exception("unplayable "+c.Id);
                Log($"request {c.GetType().Name} type={c.Type} hand={pc.Hand.Cards.Count} energy={pc.Energy}");
                void Played()=>Log("played "+c.GetType().Name);
                c.Played+=Played;
                cleanup.Add(()=>c.Played-=Played);
                if(!c.TryManualPlay(target))throw new Exception("not accepted "+c.Id);
                if (mixed) {
                    if(c==buff || c==more) {
                        await Wait(.64);
                        if(!Allowed() || RunManager.Instance.ShouldSave || !manager.IsInProgress)
                            throw new Exception("not an isolated test");
                        Log(c==buff ? "probe 1 damage" : "probe lethal damage");
                        await DamageCmd.Attack(c==buff?1m:100m).FromMonster(enemy.Monster!).Execute(null);
                        await Wait(c==buff ? 1.45 : 2.9);
                    } else if (c==draw) {
                        // Wait for the spell deferred by the first strike before interrupting it.
                        var surface=(Sprite2D)NCombatRoom.Instance!.FindChild("CastImage",true,false);
                        await Until(()=>surface.IsVisibleInTree() && surface.GetMeta("state").AsString()=="hold","held fist",45);
                    } else await Wait(c==strike ? .32 : 1.32);
                } else await Wait(c==buff?(fast?.40:1.85):c==extra?.62:c==draw?(fast?2.10:1.72):c==block?.85:1.60);
                Log($"after {c.GetType().Name} energy={pc.Energy} hand={pc.Hand.Cards.Count} strength={player.Creature.GetPowerAmount<MegaCrit.Sts2.Core.Models.Powers.StrengthPower>()}");
            }
            if (RunManager.Instance.ShouldSave) throw new Exception("unexpected save");
            Log($"done hp={player.Creature.CurrentHp} enemy={enemy.CurrentHp}");

        } catch(Exception ex) { Log("failed "+ex); } finally {
            foreach(var release in cleanup)release();
            await Wait(.35);
            if (Allowed()) ((SceneTree)Engine.GetMainLoop()).Quit();
        }
    }
}
