package game.actor;

import edu.monash.fit2099.engine.actions.Action;
import edu.monash.fit2099.engine.actions.ActionList;
import edu.monash.fit2099.engine.actions.DoNothingAction;
import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.actors.Behaviour;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.positions.GameMap;
import edu.monash.fit2099.engine.positions.Location;
import edu.monash.fit2099.engine.weapons.IntrinsicWeapon;
import game.action.AttackAction;
import game.behaviours.WanderBehaviour;
import game.attributes.Effect;
import game.attributes.Status;
import game.behaviours.AttackBehaviour;
import game.behaviours.FollowBehaviour;
import game.item.CrimsonTear;
import game.item.RemembranceFurnaceGolem;
import game.weapon.intrinsicweapons.Foot;

import java.util.TreeMap;

/**
 * Class representing the Furnace Golem
 * For now, it can only wander around the map.
 * @author Adrian Kristanto
 * Modified by Jasmine Subroto
 */
public class FurnaceGolem extends Actor {
    Display display = new Display();
    private static final int FIRST_PRIORITY = 997;
    private static final int SECOND_PRIORITY = 998;
    private static final int THIRD_PRIORITY = 999;
    private TreeMap<Integer, Behaviour> behaviours = new TreeMap<>();

    /**
     * Constructor for Furnace Golem
     */
    public FurnaceGolem() {
        super("Furnace Golem", 'A', 1000);
        this.behaviours.put(THIRD_PRIORITY, new WanderBehaviour());
        this.behaviours.put(FIRST_PRIORITY, new AttackBehaviour());
        this.setIntrinsicWeapon(new Foot());
        this.addCapability(Effect.BURN_RESISTANT);
    }

    /**
     * Select and return an action to perform on the current turn.
     * @param actions    collection of possible Actions for this Actor
     * @param lastAction The Action this Actor took last turn. Can do interesting things in conjunction with Action.getNextAction()
     * @param map        the map containing the Actor
     * @param display    the I/O object to which messages may be written
     * @return either an action or does nothing if no actions are added
     */
    @Override
    public Action playTurn(ActionList actions, Action lastAction, GameMap map, Display display) {
        if (this.hasCapability(Status.STUNNED)) {
            return new DoNothingAction();
        }

        for (Behaviour behaviour : behaviours.values()) {
            Action action = behaviour.getAction(this, map);
            if(action != null)
                return action;
        }
        return new DoNothingAction();
    }

    /**
     * A list of actions that Furnace Golem is allowed to do
     * @param otherActor the Actor that might be performing attack
     * @param direction  String representing the direction of the other Actor
     * @param map        current GameMap
     * @return an action list of all allowable actions
     */
    @Override
    public ActionList allowableActions(Actor otherActor, String direction, GameMap map) {
        ActionList actions = new ActionList();
        if (this.hasCapability(Status.STUNNED)) {
            actions.add(new DoNothingAction());
            return actions;
        } else {
            if (otherActor.hasCapability(Status.HOSTILE_TO_ENEMY)) {
                actions.add(new AttackAction(this, direction));
                this.behaviours.put(SECOND_PRIORITY, new FollowBehaviour(otherActor));
            }

            return actions;
        }
        }

    /**
     * Gets Furnace Golem's Intrinsic weapon
     * @return Foot, the intrinsic weapon
     */
    @Override
    public IntrinsicWeapon getIntrinsicWeapon() {
        return new Foot();
    }

    @Override
    public String unconscious(Actor actor, GameMap map) {
        Location currentLocation = map.locationOf(this);
        int x = currentLocation.x();
        int y = currentLocation.y();
        map.at(x, y).addItem(new RemembranceFurnaceGolem());
        map.removeActor(this);
        display.println(this + " met their demise in the hand of " + actor);
        return (this + " dropped a remembrance of Furnace Golem");
    }
}
