package game.environment;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.positions.Ground;
import game.attributes.Effect;

/**
 * A class representing a wall that cannot be entered by any actor
 * Created by:
 * @author Riordan D. Alfredo
 * Modified by:
 *
 */
public class Wall extends Ground {
    public Wall() {
        super('#', "Wall");
        this.addCapability(Effect.BURN);
    }

    @Override
    public boolean canActorEnter(Actor actor) {
        return false;
    }


}
