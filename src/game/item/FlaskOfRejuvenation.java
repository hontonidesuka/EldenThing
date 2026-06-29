/**
 * Flask of Rejuvenation class. A flask of rejuvenation item allows a player's mana
 * to increase by 100, with a total amount of 3 charges. This item can be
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

public class FlaskOfRejuvenation extends Flask implements HealCapable {

    public FlaskOfRejuvenation(){
        super("Flask of Rejuvenation", 'o', true, 100, 3);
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
            actor.modifyAttribute(BaseActorAttributes.MANA, ActorAttributeOperations.INCREASE, getHealPoints());
            display.println("Flask of Rejuvenation has been consumed. " + getFlaskCharges() +
                    " charges left.");
        }
    }

    /**
     * Information on The Flask Of Rejuvenation
     * @return string representation of the Flask of Rejuvenation
     */
    @Override
    public String toString(){
        return "This Flask of Rejuvenation (" +  super.getFlaskCharges() + " charges left)";
    }


    /**
     * List of allowable actions the Flask Of Healing is allowed to execute.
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
