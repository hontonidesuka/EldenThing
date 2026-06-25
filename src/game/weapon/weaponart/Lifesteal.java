/**
 * @Author:  Vanshika Gupta
 * Class LifeSteal is used to represent lifesteal wepon art which heals by 20 and decreases mana by 10
 */

package game.weapon.weaponart;
import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.actors.attributes.ActorAttributeOperations;
import edu.monash.fit2099.engine.actors.attributes.BaseActorAttributes;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.positions.GameMap;

public class Lifesteal implements WeaponArt {

    Display display = new Display();

    /**
     * represents what happens when Lifesteal is applied
     * @param attacker actor using the weaponArt
     * @param target actor being inflicted with the weapon art
     * @param map current map
     */
    @Override
    public void perform(Actor attacker, Actor target, GameMap map) {
        // checking to see if it has enough MANA
        if (attacker.getAttribute(BaseActorAttributes.MANA)>=10){
            attacker.heal(20);
            attacker.modifyAttribute(BaseActorAttributes.MANA,ActorAttributeOperations.DECREASE,10);
            display.println(attacker + " used Lifesteal!");
        }


    }

}