package game.powers;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.positions.GameMap;
import edu.monash.fit2099.engine.positions.Location;

/**
 * ArrowPower class that applies damage to all actors within a 3-block radius.
 * @author Clarisse Tandra
 */
public class ArrowPower implements TokenPower {
    private static final int DAMAGE = 10;
    private static final int RANGE = 3;

    /**
     * Applies power to the target and damages all actors within 3 blocks.
     *
     * @param actor  the actor using the power
     * @param map    the current GameMap
     * @param target the target actor
     */
    @Override
    public void applyPower(Actor actor, GameMap map, Actor target) {

        Location playerLocation = map.locationOf(actor);
        for (int x = playerLocation.x() - RANGE; x <= playerLocation.x() + RANGE; x++) {
            for (int y = playerLocation.y() - RANGE; y <= playerLocation.y() + RANGE; y++) {
                if (x >= 0 && x < map.getXRange().max() && y >= 0 && y < map.getYRange().max()) {
                    Location nearbyLocation = map.at(x, y);
                    if (map.isAnActorAt(nearbyLocation)) {
                        Actor nearbyActor = map.getActorAt(nearbyLocation);
                        if (nearbyActor != actor) {
                            nearbyActor.hurt(DAMAGE);
                        }
                    }
                }
            }
        }
    }

}
