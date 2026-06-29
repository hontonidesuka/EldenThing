package game.environment;

import edu.monash.fit2099.engine.actions.ActionList;
import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.positions.Ground;
import edu.monash.fit2099.engine.positions.Location;
import game.action.DrinkAction;

import game.attributes.Effect;


/**
 * A class that represents a random puddle of water.
 * Created by:
 * @author Adrian Kristanto
 * Modified by:
 *
 */
public class Puddle extends Ground {
    public Puddle() {
        super('~', "Puddle");
        this.addCapability(Effect.BURN_RESISTANT);
        this.addCapability(Effect.WATER);
    }

    @Override
    public ActionList allowableActions(Actor actor, Location location, String direction) {
        ActionList actions = super.allowableActions(actor, location, direction);
        if (location.containsAnActor()) {
            actions.add(new DrinkAction(actor, 5, location));
        }
        return actions;
    }
}
