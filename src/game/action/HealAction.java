/**
 * Class representing an action to heal (or in general, buff a character's stat)
 * This class accepts items which are HealCapable
 *
 * @author Jasmine Subroto
 */
package game.action;

import edu.monash.fit2099.engine.actions.Action;
import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.actors.attributes.BaseActorAttributes;
import edu.monash.fit2099.engine.positions.GameMap;
import game.actor.attributes.AdditionalAttributes;

public class HealAction extends Action {
    private HealCapable healCapable;

    /**
     * Constructor.
     * @param healCapable healCapable objects
     */
    public HealAction(HealCapable healCapable) {
        this.healCapable = healCapable;
    }

    /**
     * This allows an item to heal an actor depending on its capabilities
     * e.g increasing player's health, or mana, or strength.
     * @param actor The actor performing the action.
     * @param map The map the actor is on.
     * @return A string representation of the actor's modified stats after
     * being buffed/healed.
     */
    @Override
    public String execute(Actor actor, GameMap map) {
        healCapable.heal(actor);
        return "The " + actor + " has " + actor.getAttribute(BaseActorAttributes.HEALTH) + " health, " + actor.getAttribute(AdditionalAttributes.STRENGTH) + " strength, and " +
    actor.getAttribute(BaseActorAttributes.MANA) + " mana";
    }

    /**
     * A string describing the item healing the actor
     *
     * @param actor The actor performing the action.
     * @return a String, e.g. "Item heals the actor"
     */
    @Override
    public String menuDescription(Actor actor) {
        return this.healCapable + " heals the " + actor;
    }

}
