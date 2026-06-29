package game.weapon;

import game.weapon.weaponart.WeaponArt;

/**
 * Class for FurnaceEngine.
 * FurnaceEngine is a weapon that can be used by the player to attack enemies.
 * Created by:
 * @author Rebecca Lim
 */
public class FurnaceEngine extends WeaponItem{

    /**
     * Constructor.
     * @param weaponArt the weapon art of the weapon
     */
    public FurnaceEngine(WeaponArt weaponArt){
        super("Furnace Engine", 'E', 0, "hurts", 100, weaponArt);
    }

    /**
     * Method to return the intrinsic weapon of the weapon.
     * @return the intrinsic weapon of the weapon
     */
    @Override
    public String toString(){
        return "Furnace Engine";
    }
}
