/**
 * A class that applies a Poisonable status attack, resulting in damage over time
 * per tick
 * @author Jasmine Subroto
 */
package game.attributes;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.actors.StatusEffect;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.positions.Location;

/**
 * A class that represents the poisonable status effect
 */

public class Poisonable extends StatusEffect {
    Display display = new Display();
    private int ticks;
    private int damage;

    /**
     * default constructor
     * @param ticks amount of ticks
     * @param damage amount of damage each tick has
     */
    public Poisonable(int ticks, int damage){
        super("Poisoned");
        this.ticks = ticks;
        this.damage = damage;
    }

    /**
     * Poisonable status effect will damage a player every tick. Ticks will stack damage
     * Once all ticks are done, the status effect is removed.
     * @param location the location where the actor with the status effect is currently standing
     * @param actor the actor holding the status effect
     */
    @Override
    public void tick(Location location, Actor actor) {
        if(ticks == 0){
            actor.removeStatusEffect(this);
        }
        else {
            actor.hurt(damage);
            setTicks(getTicks()-1);
            display.println(actor + " was poisoned! They are taking " + damage + " damage");
        }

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
