using MegaCrit.Sts2.Core.Models.Encounters;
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
    static bool Allowed() => OS.GetUserDataDir().Replace('\\','/').EndsWith("/AstraHurtTrial04",StringComparison.Ordinal)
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
            void Hp(int a,int b) => Log($"{role} hp={a}->{b} us={Time.GetTicksUsec()}");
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
            await Wait(.5);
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
                await RunManager.Instance.EnterRoomDebug(RoomType.Elite, MapPointType.Elite, ModelDb.Encounter<EntomancerElite>().ToMutable(), false);
            }
            Log("room entered");
            var manager = CombatManager.Instance;
            // Match the game's fast-mode checkbox only in this disposable trial profile.
            var fast = OS.GetCmdlineArgs().Contains("--astra-fast");
            var normal = OS.GetCmdlineArgs().Contains("--astra-normal");
            if (fast && normal) throw new InvalidOperationException("Conflicting speed flags");
            // Read the native preference from the selected disposable profile.
            if (SaveManager.Instance.PrefsSave.FastMode != (fast ? FastModeType.Fast : FastModeType.Normal))
                throw new InvalidOperationException("Native preference was not loaded");
            Log($"room speed={SaveManager.Instance.PrefsSave.FastMode}");

            int previous=0;
            await Until(()=>manager.IsInProgress&&!manager.IsStarting&&manager.IsPartOfPlayerTurn(player)&&
                !manager.PlayerActionsDisabled&&player.Creature.CombatState?.HittableEnemies.Count>0,"init");
            Watch(player.Creature,"ironclad");
            var enemy=player.Creature.CombatState!.HittableEnemies.First();
            Watch(enemy,"enemy");
            Log($"enemy={enemy.Monster?.GetType().Name} player={player.Creature.CurrentHp}");
            await Wait(.6);
            if (NCombatRoom.Instance!.FindChild("AstraVisuals",true,false)?.GetNodeOrNull<Node2D>("Hurt1") is not {} rig)
                throw new Exception("Actor not loaded");
            var body=rig.GetParent().GetNode<AnimatedSprite2D>("Body");
            bool film=OS.GetCmdlineArgs().Contains("--astra-film");
            var control=OS.GetCmdlineArgs().Contains("--phase-test");
            using (var recorder=new Recorder("natural",rig,body,film)) {
                for(int i=0;i<3;i++) {
                    await UntilFrame(()=>manager.IsInProgress&&!manager.IsStarting&&!manager.PlayerActionsDisabled&&
                        manager.IsPartOfPlayerTurn(player)&&player.PlayerCombatState?.TurnNumber>previous&&
                        player.PlayerCombatState.Hand.Cards.Count>0);
                    previous=player.PlayerCombatState!.TurnNumber;
                    if(!Allowed()||player.Creature.IsDead||manager.IsOverOrEnding)throw new Exception("Trial ended");
                    if (SaveManager.Instance.PrefsSave.FastMode != (fast?FastModeType.Fast:FastModeType.Normal))
                        throw new Exception("Unexpected speed");
                    Log($"turn={previous} hp={player.Creature.CurrentHp} speed={SaveManager.Instance.PrefsSave.FastMode} us={Time.GetTicksUsec()}");
                    if (i==2)break;
                    await Wait(i==0?.9:2.6);
                    Log($"end turn={previous} idle={body.Frame+1}");
                    NCombatRoom.Instance!.Ui.EndTurnButton.CallReleaseLogic();
                }
                await Wait(2.8);
                Log($"natural done hp={player.Creature.CurrentHp} hit={rig.GetMeta("hit")} idle={!rig.Visible&&body.Visible}");
            }
            if(control && player.Creature.CurrentHp>12) {
                using var recorder=new Recorder("phases",rig,body,false);
                // The first post-draw here flushes the entire combat recording.
                // Begin timing idle phases only after that boundary completes.
                if (OS.GetCmdlineArgs().Contains("--capture-buffered")) {
                    var tree=(SceneTree)Engine.GetMainLoop();
                    await tree.ToSignal(tree, SceneTree.SignalName.ProcessFrame);
                    if (!File.Exists(Path.Combine(OS.GetUserDataDir(),"natural","frames.brpack")))
                        throw new InvalidOperationException("Recording was not flushed");
                }
                foreach(int phase in new[]{1,32,56,79}) {
                    await UntilFrame(()=>!rig.Visible&&body.Visible&&body.Frame+1==phase);
                    Log($"test phase={phase} before={body.Frame+1} us={Time.GetTicksUsec()}");
                    await DamageCmd.Attack(1m).FromMonster(enemy.Monster!).Execute(null);
                    await Wait(2.15);
                }
                Log($"phases done hp={player.Creature.CurrentHp} hit={rig.GetMeta("hit")}");
            }
            Log("PASS");
        } catch(Exception ex) { Log("failed "+ex); }
        finally {
            foreach(var release in cleanup)release();
            if(Allowed()) ((SceneTree)Engine.GetMainLoop()).Quit();
        }
    }

    static async Task UntilFrame(Func<bool> ok) {
        var tree=(SceneTree)Engine.GetMainLoop();
        ulong stop=Time.GetTicksMsec()+12500;
        while(!ok() && Time.GetTicksMsec()<stop) await tree.ToSignal(tree,SceneTree.SignalName.ProcessFrame);
        if(!ok())throw new TimeoutException("idle phase");
    }
}
