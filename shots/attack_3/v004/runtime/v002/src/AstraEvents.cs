using System.Runtime.CompilerServices;
using Godot;
using HarmonyLib;
using MegaCrit.Sts2.Core.Context;
using MegaCrit.Sts2.Core.Entities.Cards;
using MegaCrit.Sts2.Core.Entities.Creatures;
using MegaCrit.Sts2.Core.Hooks;
using MegaCrit.Sts2.Core.Modding;
using MegaCrit.Sts2.Core.Models;
using MegaCrit.Sts2.Core.Models.Characters;
using MegaCrit.Sts2.Core.Nodes;
using MegaCrit.Sts2.Core.Nodes.Combat;
using MegaCrit.Sts2.Core.Nodes.Rooms;
using MegaCrit.Sts2.Core.Saves;
using MegaCrit.Sts2.Core.Settings;

namespace Astra;

[ModInitializer(nameof(Init))]
[HarmonyPatch]
public static class AstraEvents
{
    private const string Owner = "Astra.Visuals";
    private static bool initialized;
    private static bool observe;
    private static bool tracing;
    private static readonly Dictionary<NCreature, AstraMount> Actors = new();
    private static readonly ConditionalWeakTable<CardPlay, object> Trances = new();

    public static void Init()
    {
        if (initialized) return;
        var patcher = new Harmony(Owner);
        try
        {
            observe = OS.GetCmdlineArgs().Contains("--astra-observe");
            tracing = observe || OS.GetCmdlineArgs().Contains("--astra-trace");
            if (!observe) AstraMount.Load();
            patcher.PatchAll(typeof(AstraEvents).Assembly);
            initialized = true;
            GD.Print($"[Astra] v0.1.8 {(observe ? "observe" : "ready")} local Ironclad");
        }
        catch (Exception ex)
        {
            patcher.UnpatchAll(Owner);
            GD.PushWarning($"[Astra] original visuals retained. {ex.Message}");
        }
    }

    internal static void Trace(string text)
    {
        if (tracing) GD.Print($"ASTRA {Time.GetTicksMsec()} {text}");
    }

    private static bool Target(NCreature node) =>
        node.Entity?.Player is { Character: Ironclad } player &&
        ReferenceEquals(player.Creature, node.Entity) && LocalContext.IsMe(player) &&
        NCombatRoom.Instance is { } room && room.IsAncestorOf(node);

    private static void Guard(Action action)
    {
        try { action(); }
        catch (Exception ex) { GD.PushWarning($"[Astra] {ex.GetType().Name} {ex.Message}"); }
    }

    private static void Attach(NCreature node)
    {
        if (!Target(node) || Actors.ContainsKey(node) || !node.Entity.IsAlive) return;
        Trace($"enter node={node.GetInstanceId()} bounds={node.Visuals.Bounds.Size} position={node.Visuals.Bounds.Position} body={node.Body.Name} parent={node.Body.GetParent().Name} scale={node.Visuals.Scale}");
        if (!observe) Actors.Add(node, new AstraMount(node));
    }

    internal static void Detach(NCreature node)
    {
        if (Actors.Remove(node, out var mount)) mount.Dispose();
    }

    [HarmonyPostfix, HarmonyPatch(typeof(NCreature), nameof(NCreature._Ready))]
    private static void Ready(NCreature __instance) => Guard(() => Attach(__instance));

    [HarmonyPrefix, HarmonyPatch(typeof(NCreature), nameof(NCreature._ExitTree))]
    private static void Exit(NCreature __instance) => Guard(() => Detach(__instance));

    [HarmonyPostfix, HarmonyPatch(typeof(NGame), nameof(NGame._Input), typeof(InputEvent))]
    private static void Input(NGame __instance, InputEvent __0)
    {
        if (Actors.Count == 0 || __0 is not InputEventKey { CtrlPressed: true, Pressed: true, Echo: false } key)
            return;
        Guard(() =>
        {
            if (__instance.GetViewport().GuiGetFocusOwner() is LineEdit or TextEdit) return;
            foreach (var actor in Actors.Values) actor.Resize(key);
        });
    }

    [HarmonyPrefix, HarmonyPatch(typeof(NCreature), nameof(NCreature.StartDeathAnim), typeof(bool))]
    private static void Die(NCreature __instance) => Guard(() =>
    {
        if (Actors.TryGetValue(__instance, out var mount)) mount.Die();
        else if (observe && Target(__instance)) Trace("death");
    });

    [HarmonyPostfix, HarmonyPatch(typeof(NCreature), nameof(NCreature.StartReviveAnim))]
    private static void Revive(NCreature __instance) => Guard(() =>
    {
        if (Actors.TryGetValue(__instance, out var mount)) mount.Revive();
        else Attach(__instance);
    });

    [HarmonyPrefix, HarmonyPatch(typeof(Hook), nameof(Hook.BeforeCardPlayed))]
    private static void Played(CardPlay __1)
    {
        // Powers already emit PowerUp. Battle Trance needs its own play signal.
        bool trance = __1.Card is MegaCrit.Sts2.Core.Models.Cards.BattleTrance;
        if (!trance && !tracing) return;
        Guard(() =>
        {
            if (__1.Player?.Character is not Ironclad || !LocalContext.IsMe(__1.Player)) return;
            if (tracing) Trace($"play type={__1.Card.Type} card={__1.Card.Id} play={RuntimeHelpers.GetHashCode(__1)}");
            if (!trance || !Trances.TryAdd(__1, new object())) return;
            foreach (var (node, mount) in Actors)
                if (ReferenceEquals(node.Entity, __1.Player.Creature) && node.Entity.IsAlive && Target(node))
                    mount.PlayCast("BattleTrance");
        });
    }

    [HarmonyPostfix, HarmonyPatch(typeof(NCreature), nameof(NCreature.SetAnimationTrigger), typeof(string))]
    private static void Trigger(NCreature __instance, string __0)
    {
        // A play can swing several times, and one swing can damage several enemies.
        bool attack = AstraDirector.IsAttackTrigger(__0);
        if (!attack && __0 != "Hit" && __0 != "PowerUp" && !tracing) return;
        Guard(() =>
        {
            if (!Target(__instance)) return;
            if (tracing) Trace($"trigger {__0}");
            if (!__instance.Entity.IsAlive || !Actors.TryGetValue(__instance, out var mount)) return;
            if (attack) mount.Play(SaveManager.Instance.PrefsSave.FastMode == FastModeType.Fast);
            else if (__0 == "PowerUp") mount.PlayCast(__0);
            else if (__0 == "Hit") mount.Hit(SaveManager.Instance.PrefsSave.FastMode == FastModeType.Fast);
        });
    }

    [HarmonyPrefix, HarmonyPatch(typeof(Hook), nameof(Hook.AfterDamageGiven))]
    private static void Damage(Creature? __2, Creature __5, CardModel? __6)
    {
        if (!tracing) return;
        Guard(() =>
        {
            if (__2?.Player?.Character is Ironclad && LocalContext.IsMe(__2))
                Trace($"damage card={__6?.Id}");
            if (__5.Player?.Character is Ironclad && LocalContext.IsMe(__5)) Trace("received");
        });
    }
}
