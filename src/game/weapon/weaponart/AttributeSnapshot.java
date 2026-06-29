/**
 * This class saves and restores actor's health, strength, and mana stats. In the future, other attributes,
 * such as Stamina, may be added.
 *
 * @author Jasmine Subroto
 */
package game.weapon.weaponart;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.actors.attributes.ActorAttributeOperations;
import edu.monash.fit2099.engine.actors.attributes.BaseActorAttributes;
import game.actor.attributes.AdditionalAttributes;
import game.weapon.weaponart.SnapshotCapable;

import java.util.HashMap;
import java.util.Map;

public class AttributeSnapshot implements SnapshotCapable {
    private HashMap<Enum<?>, Integer> currentState = new HashMap<>();

    /**
     * saves actor's attributes
     * @param actor actor whose attributes are being saved
     */
    @Override
    public void savePlayerStats(Actor actor) {
        currentState.put(BaseActorAttributes.HEALTH, actor.getAttribute(BaseActorAttributes.HEALTH));
        currentState.put(AdditionalAttributes.STRENGTH, actor.getAttribute(AdditionalAttributes.STRENGTH));
        currentState.put(BaseActorAttributes.MANA, actor.getAttribute(BaseActorAttributes.MANA));
    }

    /**
     * restores actor's attributes
     * @param actor actor whose attributes are being saved
     */
    @Override
    public void restorePlayerStats(Actor actor) {
        for (Map.Entry<Enum<?>, Integer> entry : currentState.entrySet()) {
            actor.modifyAttribute(entry.getKey(), ActorAttributeOperations.UPDATE, entry.getValue());
        }
    }
}
