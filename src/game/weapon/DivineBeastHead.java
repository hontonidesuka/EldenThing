package game.weapon;

import game.weapon.weaponart.WeaponArt;

/**
 * Class for DivineBeastHead.
 * DivineBeastHead is a weapon that can be used by the player to attack enemies.
 * Created by:
 * @author Rebecca Lim
 */
public class DivineBeastHead extends WeaponItem{

    /**
     * Constructor.
     * @param weaponArt the weapon art of the weapon
     */
    public DivineBeastHead(WeaponArt weaponArt){
        super("Divine Beast Head", '$', 0, "hurts", 100, weaponArt);
    }

    @Override
    public String toString(){
        return "Divine Beast Head";
    }
}
