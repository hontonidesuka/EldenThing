package game.action;

import edu.monash.fit2099.engine.actions.Action;
import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.positions.GameMap;
import game.attributes.Boost;

/**
 * Class representing an action to boost an actor's stats
 * Created by:
 * @contributor Rebecca Lim 33458464
 */
public class BoostAction extends Action {
    private Actor target;
    private int ticks;
    private int healthBoostAmount;
    private int manaBoostAmount;

    /**
     * Constructor.
     *
     * @param target the Actor to be consumed for the boost
     * @param ticks the duration of the boost in ticks
     * @param healthBoostAmount the amount of health to boost
     * @param manaBoostAmount the amount of mana to boost
     */
    public BoostAction(Actor target, int ticks, int healthBoostAmount, int manaBoostAmount) {
        this.target = target;
        this.ticks = ticks;
        this.healthBoostAmount = healthBoostAmount;
        this.manaBoostAmount = manaBoostAmount;
    }

    /**
     * Executes the boost action, applying the boost to the actor and removing the target.
     *
     * @param actor The actor performing the action.
     * @param map The map the actor is on.
     * @return a string describing the result of the action
     */
    @Override
    public String execute(Actor actor, GameMap map) {
        actor.addStatusEffect(new Boost(this.ticks, this.healthBoostAmount, this.manaBoostAmount));
        map.removeActor(target);
        return actor + " consumed " + target;
    }

    /**
     * Returns a description of the boost action for the menu.
     *
     * @param actor The actor performing the action.
     * @return a string representation of the action for the menu
     */
    @Override
    public String menuDescription(Actor actor) {
        return actor + " consumes " + target;
    }
}