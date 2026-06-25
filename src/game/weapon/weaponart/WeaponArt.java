package game.weapon.weaponart;
import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.positions.GameMap;

/**
 * WeaponArt interface used to allow attackers to use Quick Step and Lifesteal on a target on the map.
 * @author: Vanshika Gupta
 */
public interface WeaponArt {
    /**
     * method perform is used to use weapon arts
     * @param attacker
     * @param target
     * @param map
     */
    void perform(Actor attacker, Actor target, GameMap map);


}

