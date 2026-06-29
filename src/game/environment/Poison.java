/**
 * A class that represents Poison in a certain environment. When stepped on,
 * it will apply a poison effect
 * @author Jasmine Subroto
 */
package game.environment;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.actors.StatusEffect;
import edu.monash.fit2099.engine.items.Item;
import edu.monash.fit2099.engine.positions.Ground;
import edu.monash.fit2099.engine.positions.Location;
import game.attributes.Effect;
import game.attributes.Poisonable;
import game.attributes.Status;

/**
 * A class that represents the poison
 * Created by:
 * @author Jasmine Subroto
 *
 */
public class Poison extends Ground {
    private final static int DAMAGE = 5;
    private final static int TICKS = 3;

    /**
     * default constructor
     */
    public Poison(){
        super('+',"Poison");
    }


    /**
     * Inform a carried Item of the passage of time.
     * Poison will stay for 3 ticks
     * This method is called once per turn, if the Item is being carried.
     *
     * @param currentLocation The location of the actor carrying this Item.
     */
    @Override
    public void tick(Location currentLocation) {
        if(currentLocation.containsAnActor()){
            Actor actor = currentLocation.getActor();
            if(actor.hasCapability(Status.POISANABLE)){
                actor.addStatusEffect(new Poisonable(TICKS, DAMAGE));
            }
        }
    }
}
