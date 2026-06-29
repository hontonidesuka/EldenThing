package game.environment;

import edu.monash.fit2099.engine.positions.Ground;
import game.attributes.Effect;

/**
 * A class that represents bare dirt.
 * Created by:
 * @author Riordan D. Alfredo
 * Modified by:
 *
 */
public class Dirt extends Ground {

    public Dirt() {
        super('.', "Dirt");
        this.addCapability(Effect.BURN);
    }
}