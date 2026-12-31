extends Node2D

const CLIP := &"hurt_1"
const FPS := 36.0
const LAST := 71
@onready var player: AnimationPlayer = $Hurt1/AnimationPlayer


func _ready() -> void:
    replay()


func replay() -> void:
    player.play(CLIP)
    player.seek(0.0, true)


func current_frame() -> int:
    return clampi(floori(player.current_animation_position * FPS + 0.00001), 0, LAST)


func seek_frame(index: int) -> void:
    player.pause()
    player.seek(clampi(index, 0, LAST) / FPS, true)


func _unhandled_key_input(event: InputEvent) -> void:
    if not event is InputEventKey or not event.pressed:
        return
    match event.keycode:
        KEY_LEFT:
            seek_frame(current_frame() - 1)
        KEY_RIGHT:
            seek_frame(current_frame() + 1)
        KEY_R:
            replay()
        KEY_SPACE:
            if event.echo:
                return
            if player.is_playing():
                player.pause()
            elif current_frame() == LAST:
                replay()
            else:
                player.play()
        KEY_S, KEY_1:
            player.speed_scale = 0.5
        KEY_N, KEY_2:
            player.speed_scale = 1.0
        KEY_F, KEY_3:
            player.speed_scale = 2.0
