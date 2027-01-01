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
    static bool Allowed() => OS.GetUserDataDir().Replace('\\','/').EndsWith("/AstraLocalTrial_v001",StringComparison.Ordinal)
        && OS.GetUserDataDir().Replace('\\','/').Contains("/attack_2/v001/runtime/s01_v005/host/runs/",StringComparison.Ordinal)
        && OS.GetCmdlineArgs().Contains("--astra-trial") && OS.GetCmdlineArgs().Contains("--force-steam=off");
    public static void Init() {
        if(!Allowed() || _started) return;
        _started = true;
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
            void Ended(CombatRoom _) => Log("native CombatEnded");
            void Won(CombatRoom _) => Log("native CombatWon");
            manager.CombatEnded += Ended;
            manager.CombatWon += Won;
            cleanup.Add(()=>{manager.CombatEnded-=Ended;manager.CombatWon-=Won;});
            // Match the game's fast-mode checkbox only in this disposable trial profile.
            var fast = OS.GetCmdlineArgs().Contains("--astra-fast");
            var normal = OS.GetCmdlineArgs().Contains("--astra-normal");
            if (fast && normal) throw new InvalidOperationException("Conflicting speed flags");
            if (fast || normal) SaveManager.Instance.PrefsSave.FastMode = fast ? FastModeType.Fast : FastModeType.Normal;
            Log($"room speed={SaveManager.Instance.PrefsSave.FastMode}");
            int previous=0; var watched=new HashSet<CardModel>(ReferenceEqualityComparer.Instance);
            var film=OS.GetCmdlineArgs().Contains("--astra-turn-film");
            var tree=(SceneTree)Engine.GetMainLoop();
            void CheckLayers(string label) {
                var layers=tree.Root.FindChildren("AstraLayer","Node2D",true,false);
                var actors=tree.Root.FindChildren("AstraVisuals","Node2D",true,false);
                var surfaces=tree.Root.FindChildren("AstraSurface","Sprite2D",true,false);
                Log($"probe {label} layers={layers.Count} actors={actors.Count} surfaces={surfaces.Count}");
                int expected=label=="menu"?0:1;
                if (layers.Count!=expected || actors.Count!=expected || surfaces.Count!=expected)
                    throw new InvalidOperationException($"Wrong number of Astra nodes at {label}");
            }
            for(int i=0;i<4;i++) {
                await Until(()=>manager.IsInProgress && !manager.IsStarting && !manager.PlayerActionsDisabled &&
                    manager.IsPartOfPlayerTurn(player) && player.PlayerCombatState?.TurnNumber>previous &&
                    player.PlayerCombatState.Hand.Cards.Count>0 && player.Creature.CombatState?.HittableEnemies.Count>0, "actionable turn");
                if(i==0){
                    if (OS.GetCmdlineArgs().Contains("--astra-film")) {
                        var recorder = new Recorder();
                        cleanup.Add(recorder.Dispose);
                    }
                    Watch(player.Creature,"ironclad");
                    int n=0;
                    foreach(var enemy in player.Creature.CombatState!.Enemies)Watch(enemy,"enemy"+(++n));
                }
                await Wait(i==0 ? 3.05 : 1.75);
                Recorder? turnFilm = null;
                if (i == 0 && Allowed() && OS.GetCmdlineArgs().Contains("--astra-turn-film") &&
                    !OS.GetCmdlineArgs().Contains("--astra-film")) {
                    turnFilm = new Recorder();
                    cleanup.Add(turnFilm.Dispose);
                }
                if (i == 0 && Allowed() && OS.GetCmdlineArgs().Contains("--astra-multi")) {
                    var combat = player.Creature.CombatState!;
                    var twin = combat.CreateCard<TwinStrike>(player);
                    var sword = combat.CreateCard<SwordBoomerang>(player);
                    if (OS.GetCmdlineArgs().Contains("--astra-upgrade"))
                        CardCmd.Upgrade(sword);
                    await CardPileCmd.AddGeneratedCardToCombat(twin, PileType.Hand, player);
                    await CardPileCmd.AddGeneratedCardToCombat(sword, PileType.Hand, player);
                    await Wait(.65);
                }
                if (i == 1 && Allowed() && OS.GetCmdlineArgs().Contains("--astra-twin")) {
                    // Test-only combat hand. This never touches the run deck.
                    var twin = player.Creature.CombatState!.CreateCard<TwinStrike>(player);
                    await CardPileCmd.AddGeneratedCardToCombat(twin, PileType.Hand, player);
                    await Wait(.55);
                }
                if (i == 2 && Allowed() && OS.GetCmdlineArgs().Contains("--astra-whirlwind")) {
                    var whirlwind = player.Creature.CombatState!.CreateCard<Whirlwind>(player);
                    await CardPileCmd.AddGeneratedCardToCombat(whirlwind, PileType.Hand, player);
                    await Wait(.55);
                }
                if ((i==1 || i==2) && film && Allowed()) {
                    turnFilm=new Recorder(i==1 ? "bash" : "end");
                    cleanup.Add(turnFilm.Dispose);
                    await Wait(.32);
                }
                CheckLayers("turn"+(i+1));
                var pc=player.PlayerCombatState!;
                previous=pc.TurnNumber;
                Log($"turn={previous} hp={player.Creature.CurrentHp} energy={pc.Energy} hand={string.Join(",",pc.Hand.Cards.Select(c=>c.GetType().Name))}");
                var hand=pc.Hand.Cards.ToList();
                var ordered = hand.OrderBy(c => c switch {
                    TwinStrike or Whirlwind => -2, SwordBoomerang => -1, Bash => 0,
                    DefendIronclad when i==1 => 1, StrikeIronclad => 2, _ => 3
                }).ToList();
                foreach(var c in ordered) {
                    if(!Allowed()||player.Creature.IsDead||!manager.IsInProgress||manager.IsOverOrEnding) break;
                    if(c is not (Bash or StrikeIronclad or DefendIronclad or TwinStrike or SwordBoomerang or Whirlwind) || !pc.Hand.Cards.Contains(c))continue;
                    var target=c is DefendIronclad or SwordBoomerang or Whirlwind ? null : player.Creature.CombatState?.HittableEnemies.FirstOrDefault();
                    if(!c.CanPlayTargeting(target))continue;
                    var speed = SaveManager.Instance.PrefsSave.FastMode;
                    if ((fast && speed != FastModeType.Fast) || (normal && speed != FastModeType.Normal))
                        throw new InvalidOperationException("Unexpected speed change");
                    Log($"speed={speed} card={c.GetType().Name}");
                    Log("request "+c.GetType().Name);
                    void Played()=>Log("played "+c.GetType().Name);
                    if(watched.Add(c)) {c.Played += Played;
                    cleanup.Add(()=>c.Played -= Played);}
                    var accepted=c.TryManualPlay(target);
                    Log("enqueued="+accepted);
                    await Wait(c is TwinStrike ? 1.15 : c is SwordBoomerang or Whirlwind ? 1.85 : c is StrikeIronclad ? .32 : .85);
                }
                if(i==2 && film) {
                    await Wait(.45);
                    CheckLayers("afterLastPlay");
                    await Wait(1.8);
                    CheckLayers("reward");
                } else await Wait(1.95);
                turnFilm?.Dispose();
                if(!manager.IsInProgress||manager.IsOverOrEnding||player.Creature.IsDead||i==3)break;
                if(manager.IsPartOfPlayerTurn(player) && !manager.IsPlayerReadyToEndTurn(player)) {
                    Log("end turn");
                    NCombatRoom.Instance!.Ui.EndTurnButton.CallReleaseLogic();
                }
            }
            CheckLayers("finished");
            int hp=player.Creature.CurrentHp;
            if (!Allowed() || RunManager.Instance.ShouldSave)
                throw new InvalidOperationException("Not a disposable test run");
            var oldLayer=tree.Root.FindChild("AstraLayer",true,false)
                ?? throw new InvalidOperationException("Missing actor at rewards");
            Node? oldOwner=oldLayer;
            while (oldOwner!=null && oldOwner is not MegaCrit.Sts2.Core.Nodes.Combat.NCreature)
                oldOwner=oldOwner.GetParent();
            if (oldOwner==null) throw new InvalidOperationException("Missing actor owner");
            oldOwner.TreeExited += ()=>Log("player-tree-exited");
            Log("returning to menu");
            await NGame.Instance.ReturnToMainMenu();
            await Until(()=>NGame.Instance.MainMenu?.IsNodeReady()==true && NRun.Instance==null,"back to menu");
            await Wait(.2);
            CheckLayers("menu");
            if(GodotObject.IsInstanceValid(oldOwner) && oldOwner.IsInsideTree())
                throw new InvalidOperationException("Actor retained after leaving the room");
            Log("done hp="+hp);
        } catch(Exception ex) { Log("failed "+ex); } finally { foreach(var release in cleanup)release(); }
        await Wait(2);
        if (Allowed()) ((SceneTree)Engine.GetMainLoop()).Quit();
    }
}
