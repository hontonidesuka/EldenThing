package game.attributes;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.actors.StatusEffect;
import edu.monash.fit2099.engine.actors.attributes.ActorAttributeOperations;
import edu.monash.fit2099.engine.actors.attributes.BaseActorAttributes;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.positions.Location;

/**
 * Class representing the Boost effect
 *  * Created by:
 *  * @contributor Rebecca Lim 33458464
 */

public class Boost extends StatusEffect {
    private int ticks;
    private int originalTicks;
    private final int healthBoostAmount;
    private final int manaBoostAmount;

    /**
     * Constructor.
     *
     * @param ticks the duration of the boost in ticks
     * @param healthBoostAmount the amount of health to boost
     * @param manaBoostAmount the amount of mana to boost
     */
    public Boost(int ticks, int healthBoostAmount, int manaBoostAmount){
        super("Boosted");
        this.ticks = ticks;
        this.healthBoostAmount = healthBoostAmount;
        this.manaBoostAmount = manaBoostAmount;
        this.originalTicks = ticks;
    }

    /**
     * Tick method for the boost effect
     * @param location location of the actor
     * @param actor actor that has the boost effect
     */
    @Override
    public void tick(Location location, Actor actor) {
        Display display = new Display();


        if(this.ticks == 0){
            actor.modifyAttributeMaximum(BaseActorAttributes.HEALTH, ActorAttributeOperations.DECREASE, 30);
            actor.modifyAttributeMaximum(BaseActorAttributes.MANA, ActorAttributeOperations.DECREASE, 50);
            display.println(actor + " lost the boost.");
            actor.removeStatusEffect(this);
        } else if (this.ticks == this.originalTicks) {
            actor.modifyAttributeMaximum(BaseActorAttributes.HEALTH, ActorAttributeOperations.INCREASE, 30);
            actor.modifyAttributeMaximum(BaseActorAttributes.MANA, ActorAttributeOperations.INCREASE, 50);
            display.println(actor + " got a boost.");
        }
        setTicks(getTicks()-1);

    }

    /**
     * returns the amount of ticks
     * @return amount of ticks
     */
    public int getTicks() {
        return this.ticks;
    }

    /**
     * sets the amount of ticks
     * @param ticks amount of ticks
     */
    public void setTicks(int ticks) {
        this.ticks = ticks;
    }
}
