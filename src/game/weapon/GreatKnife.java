/**
 * This class represents a weapon called Great Knife. A Great Knife
 * is a weapon that can be wielded by the player.
 */
package game.weapon;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.items.PickUpAction;
import game.actor.Player;
import game.actor.attributes.AdditionalAttributes;
import game.weapon.weaponart.WeaponArt;

public class GreatKnife extends WeaponItem {
    private Player player;

    /**
     * Great Knife constructor. Once instantiated, it
     * can deal 60 damage with a 75% hit rate
     * @param player player wielding the great knife
     */
    public GreatKnife(Player player, WeaponArt weaponArt){
        super("Great Knife", '†', 60, "slices", 75, weaponArt);
        this.player = player;
    }

    /**
     * String representation of the Great Knife
     * @return Great Knife
     */
    @Override
    public String toString(){
        return "Great knife";
    }

    /**
     * ability to Pick up the weapon. Actor must have at least 5 strength
     * to pick up the Great Knife
     * @param actor actor picking up the weapon
     * @return a pickup action if applicable
     */
    @Override
    public PickUpAction getPickUpAction(Actor actor) {
        if(player.getAttribute(AdditionalAttributes.STRENGTH) >= 5){
            if(portable)
                return new PickUpAction(this);
        }
        else{
            display.println("Strength too low! Cannot pick up great knife");
        }
        return null;
    }

}
