package game.attributes;

import edu.monash.fit2099.engine.actions.Action;
import edu.monash.fit2099.engine.actions.ActionList;
import edu.monash.fit2099.engine.actions.DoNothingAction;
import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.actors.StatusEffect;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.positions.GameMap;
import edu.monash.fit2099.engine.positions.Location;
import game.attributes.Status;

/**
 * StunEffect so enemies will not be able to do anything for the number of ticks
 * @author Clarisse Tandra
 */
public class StunEffect extends StatusEffect {
    Display display = new Display();
    private int ticks;
    private final int damage;

    /**
     * Constructor for StunEffect
     * @param name of the effect
     * @param ticks for how long the effect last
     * @param damage per tick
     */
    public StunEffect(String name, int ticks, int damage) {
        super(name);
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
            actor.removeCapability(Status.STUNNED);
        }

        else {
            actor.hurt(damage);
            setTicks(getTicks()-1);
            display.println(actor + " was stunned! They are taking " + damage + " damage");
            actor.addCapability(Status.STUNNED);
            if (!actor.isConscious() && location != null) {
                actor.unconscious(location.map());
        }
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
