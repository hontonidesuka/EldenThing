/**
 * Interface for HealCapable items
 * An actor may choose to use items, and these items may contain the method heal that
 * will modify an actor's stat.
 * @author Jasmine Subroto
 */
package game.action;

import edu.monash.fit2099.engine.actors.Actor;

public interface HealCapable {
    void heal(Actor actor);
}
