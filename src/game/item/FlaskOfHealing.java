/**
 * Flask of healing class. A flask of healing item allows a player's health
 * to increase by 150, with a total amount of 5 charges. This item can be
 * picked up or dropped at any time by the player, but if the flask is emtpy,
 * it will notify the player that there are no charges left
 *
 * @author Jasmine Subroto
 */
package game.item;

import edu.monash.fit2099.engine.actions.ActionList;
import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.actors.attributes.ActorAttributeOperations;
import edu.monash.fit2099.engine.actors.attributes.BaseActorAttributes;
import game.action.HealAction;
import game.action.HealCapable;

public class FlaskOfHealing extends Flask implements HealCapable {

    /**
     * Constructor.
     */
    public FlaskOfHealing(){
        super("Flask of Healing", 'u', true, 150, 5);
    }

    /**
     * This lets the item give healing effects to the player and notifies
     * if the flask is empty
     * @param actor actor being healed
     */
    @Override
    public void heal(Actor actor) {
        if (getFlaskCharges() <= 0) {
            display.println("This flask is empty.");
        } else {
            this.deductFlaskCharges(1);
            actor.modifyAttribute(BaseActorAttributes.HEALTH, ActorAttributeOperations.INCREASE, getHealPoints());
            display.println("Flask of Rejuvenation has been consumed. " + getFlaskCharges() +
                    " charges left.");
        }
    }

    /**
     * Information on The Flask Of Healing
     * @return string representation of the Flask of Healing
     */
    @Override
    public String toString(){
        return "This Flask of Healing (" +  super.getFlaskCharges() + " charges left)";
    }

    /**
     * List of allowable actions the Flask Of Healing is allowed to execute
     * This will only apply after the flask has been picked up
     * @param actor the actor that owns the item
     * @return list of actions this item is allowed to do
     */
    @Override
    public ActionList allowableActions(Actor actor) {
        ActionList actions = super.allowableActions(actor);
        actions.add(new HealAction(this));
        return actions;
    }


}
