/**
 * This StingEffect will apply a sting status effect, causing
 * an actor to take damage from every sting
 *
 * @author Clarisse Tandra
 * @Modifed by: Jasmine Subroto
 */
package game.attributes;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.actors.StatusEffect;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.positions.Location;

/**
 * Represents the StingEffect status effect which applies poison damage over time to an Actor.
 * @author Clarisse Tandra
 * Modified by: Jasmine Subroto
 */
public class StingEffect extends StatusEffect {
    Display display = new Display();
    private int ticks;
    private final int damage;

    /**
     * Constructor to initialize the StingEffect with the number of ticks and damage per tick.
     * @param ticks the number of turns the effect lasts
     * @param damage the amount of damage dealt per tick
     */
    public StingEffect(int ticks, int damage){
        super("Sting effect");
        this.ticks = ticks;
        this.damage = damage;
    }

    /**
     * Applies the effect each game tick, dealing damage and removing the effect when its done
     * @param location the location of the Actor
     * @param actor the Actor affected
     */
    @Override
    public void tick(Location location, Actor actor) {
        if(ticks == 0){
            actor.removeStatusEffect(this);
        }

        actor.hurt(damage);
        setTicks(getTicks()-1);
        display.println(actor + " was stung! They are taking " + damage + " damage");

        if(!actor.isConscious() && location != null){
            actor.unconscious(location.map());
        }
    }

    /**
     * returns the amount of ticks
     * @return amount of ticks
     */
    public int getTicks() {
        return ticks;
    }

    /**
     * sets the amount of ticks
     * @param ticks amount of ticks
     */
    public void setTicks(int ticks) {
        this.ticks = ticks;
    }
}
