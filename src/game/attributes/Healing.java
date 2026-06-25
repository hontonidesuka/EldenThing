package game.attributes;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.actors.StatusEffect;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.positions.Location;

/**
 * A class that represents the healing status effect.
 * Created by:
 * @contributor Rebecca Lim 33458464
 */
public class Healing extends StatusEffect {
    private int ticks;
    private final int healAmount;

    /**
     * Constructor.
     *
     * @param ticks the duration of the healing effect in ticks
     * @param healAmount the amount of health to heal each tick
     */
    public Healing(int ticks, int healAmount) {
        super("Healing");
        this.ticks = ticks;
        this.healAmount = healAmount;
    }

    /**
     * Tick method for the healing effect.
     * Heals the actor and decreases the tick count.
     * Removes the effect when ticks reach zero.
     *
     * @param location the location of the actor
     * @param actor the actor that has the healing effect
     */
    @Override
    public void tick(Location location, Actor actor) {
        Display display = new Display();
        setTicks(getTicks() - 1);
        if (ticks == 0) {
            actor.removeStatusEffect(this);
        }

        actor.heal(healAmount);
        display.println(actor + " is healing! They are healing " + healAmount + " health");
    }

    /**
     * Returns the amount of ticks remaining.
     *
     * @return the amount of ticks
     */
    public int getTicks() {
        return ticks;
    }

    /**
     * Sets the amount of ticks.
     *
     * @param ticks the amount of ticks
     */
    public void setTicks(int ticks) {
        this.ticks = ticks;
    }
}