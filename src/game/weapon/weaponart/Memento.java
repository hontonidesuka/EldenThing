/**
 * This class demonstrates Memento Weapon Art, a weapon art with a 50% chance to save and restore
 * stats of an actor when triggered.
 *
 * @author Jasmine Subroto
 */
package game.weapon.weaponart;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.actors.attributes.BaseActorAttributes;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.positions.GameMap;
import game.actor.attributes.AdditionalAttributes;

import java.util.*;

public class Memento implements WeaponArt {
    Display display = new Display();
    private boolean isActorSaved = false;
    private final SnapshotCapable snapshotCapable = new AttributeSnapshot();

    /**
     * Default constructor
     */
    public Memento(){

    }

    /**
     * performs the weapon art functionality, saving actor stats with a 50% chance. If snapshotted,
     * the attributes may be restored
     * @param attacker the actor wielding the weapon art
     * @param target target
     * @param map map the actors are in
     */
    @Override
    public void perform(Actor attacker, Actor target, GameMap map) {
        if (attacker.getAttribute(BaseActorAttributes.HEALTH)>=5) {
            attacker.hurt(5);
            if(new Random().nextInt(100) < 50){
                isActorSaved = true;
                snapshotCapable.savePlayerStats(attacker);
                display.println(attacker + " triggered Memento! Attributes are now snapshot. They currently have " +
                        attacker.getAttribute(BaseActorAttributes.HEALTH) + " health, " +
                        attacker.getAttribute(BaseActorAttributes.MANA) + " mana, " +
                        attacker.getAttribute(AdditionalAttributes.STRENGTH) + " strength");
            }
            else{
                if(isActorSaved){
                    if(new Random().nextInt(100) < 50){
                        snapshotCapable.restorePlayerStats(attacker);
                        display.println(attacker + "'s attributes were restored to the past state. They now have "
                                + attacker.getAttribute(BaseActorAttributes.HEALTH) + " health, " +
                                attacker.getAttribute(BaseActorAttributes.MANA) + " mana, " +
                                attacker.getAttribute(AdditionalAttributes.STRENGTH) + " strength");
                    }
                }
            }
        }
    }
}
