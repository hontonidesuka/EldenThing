package game.item;

import edu.monash.fit2099.engine.actions.ActionList;
import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.items.Item;
import game.action.HealAction;
import game.action.HealCapable;
import game.attributes.Healing;

/**
 * A class that represents the Crimson Tear item.
 * Created by:
 * @contributor Rebecca Lim 33458464
 */
public class CrimsonTear extends Item implements HealCapable {

    /**
     * Constructor for the Crimson Tear item.
     * Initializes the item with a name, display character, and portability.
     */
    public CrimsonTear() {
        super("Crimson Tear", '*', true);
    }

    /**
     * Heals the actor by removing the item from their inventory and adding a healing status effect.
     *
     * @param actor the actor to be healed
     */
    @Override
    public void heal(Actor actor) {
        actor.removeItemFromInventory(this);
        actor.addStatusEffect(new Healing(5, 30));
    }

    /**
     * Returns a list of allowable actions that other actors can perform on this item.
     *
     * @param actor the actor performing the action
     * @return a list of allowable actions
     */
    @Override
    public ActionList allowableActions(Actor actor) {
        ActionList actions = super.allowableActions(actor);
        actions.add(new HealAction(this));
        return actions;
    }
}