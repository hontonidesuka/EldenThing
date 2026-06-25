/**
 * Shadow fragment class. This shadow fragment class can be used to create a
 * Shadow Fragment item. When consumed, a player's maximum health increases by 50 points,
 * maximum mana by 25, and maximum strength by 10. Once used, shadow fragment will disappear.
 * It can be picked up and dropped off at any time.
 *
 * @author Jasmine Subroto
 */
package game.item;

import edu.monash.fit2099.engine.actions.ActionList;
import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.actors.attributes.ActorAttributeOperations;
import edu.monash.fit2099.engine.actors.attributes.BaseActorAttributes;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.items.Item;
import game.action.HealAction;
import game.action.HealCapable;
import game.actor.attributes.AdditionalAttributes;

public class ShadowFragment extends Item implements HealCapable {
    Display display = new Display();
    private int healthPoints;
    private int manaPoints;
    private int strengthPoints;
    private int charges;

    /**
     * Shadow fragment non default constructor.
     */
    public ShadowFragment(){
        super("Shadow Fragment", 'e', true);
        this.healthPoints = 25;
        this.manaPoints = 25;
        this.strengthPoints = 5;
        this.charges = 1;
    }

    /**
     * returns amount of charges shadow fragment has
     * @return amount of charges
     */
    public int getCharges() {
        return charges;
    }

    /**
     * modifies the amount of charges shadow fragment has
     * @param charges amount of charges
     */
    public void setCharges(int charges) {
        this.charges = charges;
    }

    /**
     * Gives healing capabilities to an actor
     * @param actor Actor consuming shadow fragment
     */
    @Override
    public void heal(Actor actor){
        if(getCharges() < 0){
            display.println("The shadow fragment cannot be consumed anymore.");
        }
        else{
            display.println("The shadow fragment has been used.");
            actor.removeItemFromInventory(this);
            actor.modifyAttributeMaximum(BaseActorAttributes.HEALTH, ActorAttributeOperations.INCREASE, 50);
            actor.modifyAttributeMaximum(BaseActorAttributes.MANA, ActorAttributeOperations.INCREASE, 25);
            actor.modifyAttributeMaximum(AdditionalAttributes.STRENGTH, ActorAttributeOperations.INCREASE, 5);
        }
    }

    /**
     * String representation of the shadow fragment
     * @return shadow fragment
     */
    @Override
    public String toString(){
        return "Shadow fragment";
    }

    /**
     * Method to store actions Shadow Fragment may execute
     * @param actor the actor that owns the item
     * @return Shadow Fragment's allowable actions
     */
    @Override
    public ActionList allowableActions(Actor actor) {
        ActionList actions = super.allowableActions(actor);
        actions.add(new HealAction(this));
        return actions;
    }

}
