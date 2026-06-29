package game.powers;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.positions.GameMap;
import edu.monash.fit2099.engine.positions.Location;

/**
 * BlastPower class that pushes enemies away by 3 blocks.
 * @author Clarisse Tandra
 */
public class BlastPower implements TokenPower {
    Display display = new Display();

    /**
     * Applies the  power to push the target away from the actor using this power.
     * If either the actor or the target are not present on the game map, the method does nothing.
     *
     * @param actor  the actor who attacks
     * @param map    the game map where the actors are located.
     * @param target the target actor
     */
    @Override
    public void applyPower(Actor actor, GameMap map, Actor target) {
        if (!map.contains(target) || !map.contains(actor)) {
            return;
        }

        Location here = map.locationOf(actor);
        Location there = map.locationOf(target);


        int distanceX = there.x() - here.x();
        int distanceY = there.y() - here.y();

        moveTarget(target, map, distanceX * 3, distanceY * 3);
    }

    /**
     * Tries to move the target up to 3 blocks away, checking map boundaries.
     * If moving 3 blocks is not possible, it tries 2 blocks, then 1.
     */
    private void moveTarget(Actor target, GameMap map, int distanceX, int distanceY) {
        Location currentLocation = map.locationOf(target);


        if (isWithinBounds(map, currentLocation.x() + distanceX, currentLocation.y() + distanceY)) {
            Location newLocation = map.at(currentLocation.x() + distanceX, currentLocation.y() + distanceY);
            if (moveIfPossible(target, map, newLocation)) return;
        }


        if (isWithinBounds(map, currentLocation.x() + (distanceX / 3) * 2, currentLocation.y() + (distanceY / 3) * 2)) {
            Location newLocation = map.at(currentLocation.x() + (distanceX / 3) * 2, currentLocation.y() + (distanceY / 3) * 2);
            if (moveIfPossible(target, map, newLocation)) return;
        }


        if (isWithinBounds(map, currentLocation.x() + (distanceX / 3), currentLocation.y() + (distanceY / 3))) {
            Location newLocation = map.at(currentLocation.x() + (distanceX / 3), currentLocation.y() + (distanceY / 3));
            moveIfPossible(target, map, newLocation);
        } else {
            display.println("No valid move available. Target remains in place.");
        }
    }

    /**
     * Checks if the given coordinates are within the bounds of the map.
     *
     * @param map The game map.
     * @param x The x-coordinate to check.
     * @param y The y-coordinate to check.
     * @return true if the coordinates are within the map's boundaries, false otherwise.
     */
    private boolean isWithinBounds(GameMap map, int x, int y) {
        return x >= 0 && x < map.getXRange().max() && y >= 0 && y < map.getYRange().max();
    }

    /**
     * Attempts to move the target actor to the specified location if possible.
     *
     * @param target the target actor to move.
     * @param map the game map.
     * @param location the location to move the target to.
     * @return true if the actor was moved.
     */
    private boolean moveIfPossible(Actor target, GameMap map, Location location) {
        if (location.canActorEnter(target)) {
            map.moveActor(target, location);
            display.println("Target moved to: (" + location.x() + ", " + location.y() + ")");
            return true;
        }
        return false;
    }
}
