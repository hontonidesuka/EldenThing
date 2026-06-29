/**
 * A class that is able to initiate fire on Burnable things (either actor,
 * ground, etc.) It burns for 5 turns then removes itself from the premises.
 *
 * @author Jasmine Subroto
 */
package game.item;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.items.Item;
import edu.monash.fit2099.engine.positions.Location;
import game.attributes.Effect;

public class Fire extends Item {
    private int ticks;

    public Fire() {
        super("Fire", 'w', false);
        this.ticks = 5;
    }


    /**
     * Inform a carried Item of the passage of time.
     * Fire will stay for 5 ticks. Once 5 turns are up, it will
     * disappear.
     * This method is called once per turn, if the Item is being carried.
     *
     * @param currentLocation The location of the actor carrying this Item.
     */
    @Override
    public void tick(Location currentLocation) {
        Actor actor = currentLocation.getActor();

        if(ticks == 0){
            currentLocation.removeItem(this);
        }
        else if(actor!=null && currentLocation.getGround().hasCapability(Effect.BURN)){
            setTicks(getTicks() - 1);
            if(actor.hasCapability(Effect.BURN)){
                actor.hurt(5);
                if(!actor.isConscious()){
                    actor.unconscious(currentLocation.map());
                }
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
